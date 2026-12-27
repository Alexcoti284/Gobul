import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

import { dash, swim } from "@/components/cast/swim";
import { readTrack } from "@/components/ink/move";
import { readPath } from "@/components/ink/path";
import { speciesIds } from "@/data/catalog";
import { ART_VERSION } from "@/data/species-art";

const drawings = speciesIds.map(
  (id) => [id, readFileSync(`public/species/${id}.svg`, "utf8")] as const,
);

// Browsers keep them for a year.
test("the drawings have the version of their address", () => {
  const files = drawings.map(([, svg]) => svg).sort();
  const hash = createHash("sha256").update(files.join("")).digest("hex");
  expect(hash.slice(0, 8), 'run "npm run build:species"').toBe(ART_VERSION);
});

// The pen, which makes them swim, only knows about paths.
test.each(drawings)("%s is drawn with lines inside its canvas", (_, svg) => {
  expect(svg).not.toMatch(/<(circle|ellipse|rect|line|poly|style|script)/);
  for (const [, d] of svg.matchAll(
    /stroke="#0f2836"[^>]* d="([^"]+)"/g, // what has its line around
  ))
    for (const { points } of readPath(d))
      for (let i = 0; i < points.length; i += 6) {
        expect(points[i]).toBeGreaterThanOrEqual(0);
        expect(points[i]).toBeLessThanOrEqual(200);
        expect(points[i + 1]).toBeGreaterThanOrEqual(0);
        expect(points[i + 1]).toBeLessThanOrEqual(120);
      }
});

test.each(drawings)("%s can swim and blink", (_, svg) => {
  const names = [...svg.matchAll(/data-part="([^"]+)"/g)].map(
    ([, name]) => name,
  );
  expect(names).toContain("pupil");
  expect(svg).toContain('data-look="eye" data-name="shut"');
  for (const { seconds, parts } of [swim, dash]) {
    // Everything that it has moves, but its pupils, which follow the mouse.
    for (const name of names)
      if (name !== "pupil") expect(parts).toHaveProperty(name);
    for (const track of Object.values(parts!))
      expect(readTrack(track).at(-1)!.at).toBeLessThanOrEqual(seconds + 0.01);
  }
});
