// "Photos" of known measures, to check how far off the calculation is: a flat
// scene in millimetres seen by a phone camera, with its blur, shadows, noise
// and JPEG compression.
import { readFileSync } from "node:fs";
import sharp from "sharp";

import type { SpeciesId } from "@/data/catalog";
import type { CV } from "@/lib/measure/detect";
import type { Point } from "@/lib/measure/geometry";
import { markerRows } from "@/lib/measure/reference";
import { grounds, type Ground } from "@/scripts/seed/photo";

export type Shot = {
  reference: keyof typeof things | null;
  species?: SpeciesId;
  length?: number; // mm, from snout to tail
  ground?: Ground;
  at?: number; // where along the fish lies the reference: 0 snout, 1 tail
  tilt?: number; // degrees away from looking straight down
  toward?: number; // degrees, which way it leans
  height?: number; // mm from the camera to the ground
  width?: number; // pixels of the long side
  random: () => number;
};

// The same numbers every time, so that the photos do not change.
export function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

const radians = (degrees: number) => (degrees * Math.PI) / 180;

// A pinhole camera of 26 mm (equivalent), the usual one in phones.
export function camera(
  photo: { width: number; height: number },
  aim: Point,
  height: number,
  tilt: number,
  toward: number,
) {
  const focal = (26 / 43.27) * Math.hypot(photo.width, photo.height);
  const [s, c] = [Math.sin(radians(tilt)), Math.cos(radians(tilt))];
  const [ds, dc] = [Math.sin(radians(toward)), Math.cos(radians(toward))];
  const z = [s * dc, s * ds, -c];
  const far = height / c;
  const from = [aim.x - far * z[0], aim.y - far * z[1], height];
  const flat = Math.hypot(1 - z[0] * z[0], z[0] * z[1], z[0] * z[2]);
  const x = [1 - z[0] * z[0], -z[0] * z[1], -z[0] * z[2]].map((v) => v / flat);
  const y = [
    z[1] * x[2] - z[2] * x[1],
    z[2] * x[0] - z[0] * x[2],
    z[0] * x[1] - z[1] * x[0],
  ];
  // Seen from above, the vertical axis of the photo goes the other way.
  const dot = (a: number[], b: number[]) =>
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  return (p: Point, above = 0): Point => {
    const ray = [p.x - from[0], p.y - from[1], above - from[2]];
    const depth = dot(ray, z);
    return {
      x: photo.width / 2 + (focal * dot(ray, x)) / depth,
      y: photo.height / 2 - (focal * dot(ray, y)) / depth,
    };
  };
}

const drawMarker = (rows: string[]) => `
  <rect x="-12" y="-12" width="124" height="124" fill="#f3f1ea"/>
  <rect width="100" height="100" fill="#1b1b1b"/>
  ${rows
    .flatMap((row, y) =>
      [...row].map((bit, x) =>
        bit === "1"
          ? `<rect x="${((x + 1) * 100) / 6}" y="${((y + 1) * 100) / 6}" width="16.72" height="16.72" fill="#f3f1ea"/>`
          : "",
      ),
    )
    .join("")}`;

// What can lie beside the fish, in millimetres.
const things = {
  marker: { width: 100, height: 100, drawing: drawMarker(markerRows) },
  card: {
    width: 85.6,
    height: 53.98,
    drawing: `
      <defs><linearGradient id="card" x2="1" y2="1"><stop stop-color="#2f6fb5"/><stop offset="1" stop-color="#7fb2df"/></linearGradient></defs>
      <rect width="85.6" height="53.98" rx="3.18" fill="url(#card)"/>
      <rect x="8" y="19" width="12" height="9" rx="1.5" fill="#d8c27a"/>
      <rect x="6" y="32" width="73" height="8" fill="#e9dfc6"/>
      <circle cx="68" cy="12" r="6" fill="#e8734a" opacity=".85"/>
      <circle cx="75" cy="12" r="6" fill="#f0b64a" opacity=".85"/>`,
  },
  // These two are not references: number 1 of the same dictionary and a phone.
  otherMarker: {
    width: 100,
    height: 100,
    drawing: drawMarker(["0000", "1111", "1001", "1010"]),
  },
  phone: {
    width: 72,
    height: 147,
    drawing: `
      <rect width="72" height="147" rx="9" fill="#1d2024"/>
      <rect x="3" y="3" width="66" height="141" rx="7" fill="#47586e"/>`,
  },
};

const cache = new Map<SpeciesId, Promise<{ snout: Point; tail: Point }>>();

// The two farthest points of a drawing, in its own units (200 × 120).
function endsOf(id: SpeciesId) {
  const find = async () => {
    const { data, info } = await sharp(`public/species/${id}.svg`, {
      density: 288,
    })
      .ensureAlpha()
      .extractChannel(3)
      .raw()
      .toBuffer({ resolveWithObject: true });
    const edge: Point[] = [];
    for (let y = 0; y < info.height; y++) {
      const row = data.subarray(y * info.width, (y + 1) * info.width);
      const first = row.findIndex((alpha) => alpha > 128);
      if (first < 0) continue;
      const last = row.findLastIndex((alpha) => alpha > 128);
      edge.push({ x: first, y }, { x: last + 1, y });
    }
    let [snout, tail, longest] = [edge[0], edge[0], 0];
    for (const a of edge) {
      for (const b of edge) {
        const length = Math.hypot(a.x - b.x, a.y - b.y);
        if (a.x < b.x && length > longest) {
          [snout, tail, longest] = [a, b, length];
        }
      }
    }
    const unit = 200 / info.width;
    return {
      snout: { x: snout.x * unit, y: snout.y * unit },
      tail: { x: tail.x * unit, y: tail.y * unit },
    };
  };
  if (!cache.has(id)) cache.set(id, find());
  return cache.get(id)!;
}

export async function takePhoto(cv: CV, shot: Shot) {
  const { reference, random, species = "dicentrarchus-labrax" } = shot;
  const { length = 420, ground = "deck", at = 0.5, tilt = 0 } = shot;
  const { toward = 90, width = 1600 } = shot;
  const height = shot.height ?? Math.max(550, length * 1.1);
  const photo = { width, height: width * 0.75 };

  // The scene, in millimetres, with the snout at the origin.
  const ends = await endsOf(species);
  const [dx, dy] = [ends.tail.x - ends.snout.x, ends.tail.y - ends.snout.y];
  const zoom = length / Math.hypot(dx, dy);
  const snout = { x: 0, y: 0 };
  const tail = { x: dx * zoom, y: dy * zoom };
  const thing = reference && things[reference];
  const corner = {
    x: tail.x * at - (thing?.width ?? 0) / 2,
    y: 0.28 * length + 15,
  };
  const see = camera(photo, { x: tail.x / 2, y: 40 }, height, tilt, toward);

  const side = 2.6 * height;
  const left = tail.x / 2 - side / 2;
  const top = 40 - side / 2;
  const pixels = Math.min(4200, Math.round(side * 3));
  const drawing = readFileSync(`public/species/${species}.svg`, "utf8").replace(
    "<svg ",
    `<svg x="${-ends.snout.x * zoom}" y="${-ends.snout.y * zoom}" width="${200 * zoom}" height="${120 * zoom}" `,
  );
  const turn = random() * 24 - 12;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${pixels}" height="${pixels}" viewBox="${left} ${top} ${side} ${side}">
    <g transform="translate(${left} ${top}) scale(${side / 1200} ${side / 900})">${grounds[ground](random)}</g>
    <ellipse cx="${tail.x / 2}" cy="${length * 0.06}" rx="${length * 0.45}" ry="${length * 0.13}" fill="#1c2c38" opacity=".22"/>
    ${drawing}
    ${thing ? `<g transform="translate(${corner.x} ${corner.y}) rotate(${turn} ${thing.width / 2} ${thing.height / 2})"><rect x=".5" y=".8" width="${thing.width + 0.5}" height="${thing.height + 0.4}" rx="3" fill="#000" opacity=".3"/>${thing.drawing}</g>` : ""}
  </svg>`;
  const flat = await sharp(Buffer.from(svg))
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  // Lenses blur light, not screen values.
  const toLight = Uint16Array.from({ length: 256 }, (_, v) =>
    Math.round(65535 * (v / 255) ** 2.2),
  );
  const scene = new cv.Mat(flat.info.height, flat.info.width, cv.CV_16UC3);
  const light = scene.data16U;
  for (let i = 0; i < light.length; i++) light[i] = toLight[flat.data[i]];

  const over = 2; // drawn at twice the size and then reduced
  const square = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ];
  const from = cv.matFromArray(
    4,
    1,
    cv.CV_32FC2,
    square.flatMap(([u, v]) => [u * pixels, v * pixels]),
  );
  const to = cv.matFromArray(
    4,
    1,
    cv.CV_32FC2,
    square.flatMap(([u, v]) => {
      const p = see({ x: left + u * side, y: top + v * side });
      return [p.x * over, p.y * over];
    }),
  );
  const move = cv.getPerspectiveTransform(from, to);
  const seen = new cv.Mat();
  cv.warpPerspective(
    scene,
    seen,
    move,
    new cv.Size(photo.width * over, photo.height * over),
    cv.INTER_LINEAR,
    cv.BORDER_REPLICATE,
    new cv.Scalar(),
  );
  cv.GaussianBlur(seen, seen, new cv.Size(0, 0), 0.9 * over);
  cv.resize(
    seen,
    seen,
    new cv.Size(photo.width, photo.height),
    0,
    0,
    cv.INTER_AREA,
  );

  // Uneven light, sensor noise and the usual compression.
  const [lx, ly] = [random() - 0.5, random() - 0.5];
  const toScreen = Float32Array.from(
    { length: 4096 },
    (_, v) => 255 * (v / 4095) ** (1 / 2.2),
  );
  const noise = Float32Array.from(
    { length: 65536 },
    () => (random() + random() + random() - 1.5) * 8,
  );
  const values = seen.data16U;
  const raw = Buffer.alloc(photo.width * photo.height * 3);
  for (let y = 0, i = 0; y < photo.height; y++) {
    for (let x = 0; x < photo.width; x++) {
      const shade =
        0.85 + 0.5 * (lx * (x / photo.width) + ly * (y / photo.height));
      for (let c = 0; c < 3; c++, i++) {
        const value = Math.min(4095, (values[i] * shade) >> 4);
        const grain = noise[Math.imul(i, 40503) & 65535];
        raw[i] = Math.max(0, Math.min(255, toScreen[value] + grain));
      }
    }
  }
  for (const item of [scene, from, to, move, seen]) item.delete();
  const jpeg = await sharp(raw, { raw: { ...photo, channels: 3 } })
    .jpeg({ quality: 85 })
    .toBuffer();
  const { data } = await sharp(jpeg)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  return {
    ...photo,
    data: new Uint8ClampedArray(data),
    jpeg,
    length,
    snout: see(snout),
    tail: see(tail),
    see,
  };
}
