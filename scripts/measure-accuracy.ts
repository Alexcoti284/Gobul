// How far off the photo measurement is, on generated photos of known measures.
// Prints the table of docs/medicion.md. Usage: npm run measure:accuracy
import { fork } from "node:child_process";
import { availableParallelism } from "node:os";

import { findReference } from "@/lib/measure/detect";
import { measure } from "@/lib/measure/geometry";
import { estimateLength, referenceSizes } from "@/lib/measure/reference";
import { seeded, takePhoto } from "@/tests/measure-photo";
import { loadOpenCV } from "@/tests/opencv";

// Without an error if the app would not give a length for that photo.
type Result = { group: string; error?: number; isWithin?: boolean };

const shots = (["marker", "card"] as const).flatMap((reference) =>
  [0.5, 0].flatMap((at) =>
    [200, 400, 700, 1000].flatMap((length) =>
      [0, 10, 20, 30].flatMap((tilt) =>
        (["deck", "sand", "grass"] as const).map((ground) => ({
          group: `${reference === "marker" ? "Marcador" : "Tarjeta"} | ${at ? "centro" : "hocico"} | ${length / 10} cm`,
          reference,
          at,
          length,
          tilt,
          ground,
        })),
      ),
    ),
  ),
);

async function measureShots(part: number, parts: number) {
  const { cv } = await loadOpenCV();
  for (const [i, { group, ...shot }] of shots.entries()) {
    if (i % parts !== part) continue;
    const random = seeded(i + 1);
    const photo = await takePhoto(cv, {
      ...shot,
      species: random() > 0.5 ? "sparus-aurata" : "esox-lucius",
      toward: random() * 360,
      random,
    });
    const result: Result = { group };
    const found = findReference(cv, photo);
    const { snout, tail, length } = photo;
    const estimate = found && estimateLength(found, [snout, tail]);
    if (estimate) {
      const size = referenceSizes[found.kind];
      const exact = measure(found.corners, size, snout, tail);
      result.error = Math.abs(exact / length - 1);
      result.isWithin = Math.abs(estimate.length - length) <= estimate.margin;
    }
    process.send?.(result);
  }
}

if (process.send) {
  await measureShots(Number(process.argv[2]), Number(process.argv[3]));
  process.exit(0);
}

const parts = Math.max(1, Math.min(10, availableParallelism() - 2));
const results: Result[] = [];
await Promise.all(
  Array.from({ length: parts }, (_, part) => {
    const child = fork(process.argv[1], [String(part), String(parts)]);
    child.on("message", (result: Result) => results.push(result));
    return new Promise((resolve) => child.on("exit", resolve));
  }),
);

const percent = (value: number) =>
  `${(100 * value).toFixed(2).replace(".", ",")} %`;
console.log(
  "| Referencia | Junto al | Pez | Fotos con talla | Error mediano | Error máximo | Dentro del margen |",
);
console.log("| --- | --- | --- | --- | --- | --- | --- |");
for (const group of new Set(shots.map((shot) => shot.group))) {
  const all = results.filter((result) => result.group === group);
  const errors = all.flatMap(({ error }) => error ?? []).sort((a, b) => a - b);
  const [middle, worst] = errors.length
    ? [errors[errors.length >> 1], errors[errors.length - 1]].map(percent)
    : ["—", "—"];
  const within = all.filter((result) => result.isWithin).length;
  console.log(
    `| ${group} | ${errors.length} de ${all.length} | ${middle} | ${worst} | ${within} de ${errors.length} |`,
  );
}
