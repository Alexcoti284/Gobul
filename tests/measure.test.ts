import { readFileSync } from "node:fs";
import * as ort from "onnxruntime-web/wasm";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { beforeAll, describe, expect, it } from "vitest";

import { Marker } from "@/components/measure/marker";
import { refineCorners, type Photo } from "@/lib/measure/corners";
import { findReference, type CV } from "@/lib/measure/detect";
import { findEnds } from "@/lib/measure/ends";
import {
  distance,
  measure,
  type Point,
  type Quad,
} from "@/lib/measure/geometry";
import {
  estimateLength,
  isTooTilted,
  referenceSizes,
  type Reference,
} from "@/lib/measure/reference";

import { camera, seeded, takePhoto, type Shot } from "./measure-photo";
import { loadOpenCV } from "./opencv";

let cv: CV;
beforeAll(async () => {
  ({ cv } = await loadOpenCV());
});

const toPoints = (...corners: [number, number][]) =>
  corners.map(([x, y]) => ({ x, y })) as Quad;

async function toPhoto(image: Buffer | string): Promise<Photo> {
  const { data, info } = await sharp(image)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  return { data: new Uint8ClampedArray(data), width, height };
}

describe("the calculation", () => {
  const photo = { width: 1600, height: 1200 };

  // A marker beside a fish of 60 cm, without any error of detection.
  function scene(tilt: number, height = 900) {
    const see = camera(photo, { x: 300, y: 0 }, height, tilt, 60);
    const corners = toPoints([250, 60], [350, 60], [350, 160], [250, 160]).map(
      (corner) => see(corner),
    ) as Quad;
    const reference: Reference = { kind: "marker", corners };
    const ends: [Point, Point] = [see({ x: 0, y: 0 }), see({ x: 600, y: 0 })];
    return { reference, ends };
  }

  it("undoes the perspective exactly", () => {
    for (const tilt of [0, 15, 30, 45]) {
      const { reference, ends } = scene(tilt);
      expect(
        measure(reference.corners, referenceSizes.marker, ...ends),
      ).toBeCloseTo(600, 6);
    }
  });

  it("rounds to half a centimetre and says how far off it may be", () => {
    const { reference, ends } = scene(10);
    expect(estimateLength(reference, ends)).toEqual({
      length: 600,
      margin: 15,
    });
  });

  it("gives no number when it cannot know", () => {
    const { reference, ends } = scene(10);
    expect(estimateLength(reference, [ends[0], ends[0]])).toBeNull();
    // From so far away the marker is only a few pixels wide.
    const far = scene(10, 9000);
    expect(estimateLength(far.reference, far.ends)).toBeNull();
  });

  it("rejects photos that are not taken from above", () => {
    expect(isTooTilted(scene(30).reference, photo)).toBe(false);
    expect(isTooTilted(scene(50).reference, photo)).toBe(true);
  });
});

describe("photos of known measures", () => {
  const cases: (Omit<Shot, "random"> & { limit: number })[] = [
    { reference: "marker", length: 250, limit: 0.01 },
    {
      reference: "marker",
      length: 600,
      ground: "sand",
      tilt: 20,
      toward: 200,
      limit: 0.01,
    },
    {
      reference: "marker",
      length: 950,
      ground: "grass",
      tilt: 30,
      toward: 320,
      limit: 0.01,
    },
    { reference: "card", length: 220, tilt: 10, limit: 0.03 },
    {
      reference: "card",
      length: 380,
      ground: "sand",
      tilt: 15,
      toward: 45,
      limit: 0.03,
    },
  ];
  it.each(cases)(
    "$reference, $length mm: off by less than $limit",
    async ({ limit, ...shot }) => {
      const photo = await takePhoto(cv, { ...shot, random: seeded(7) });
      const found = findReference(cv, photo)!;
      expect(found.kind).toBe(shot.reference);
      const size = referenceSizes[found.kind];
      const { snout, tail, length } = photo;
      const error = measure(found.corners, size, snout, tail) / length - 1;
      expect(Math.abs(error)).toBeLessThan(limit);

      const estimate = estimateLength(found, [snout, tail])!;
      expect(Math.abs(estimate.length - length)).toBeLessThanOrEqual(
        estimate.margin,
      );
    },
  );

  it.each([null, "otherMarker", "phone"] as const)(
    "does not make up a reference: %s",
    async (reference) => {
      const photo = await takePhoto(cv, { reference, random: seeded(3) });
      expect(findReference(cv, photo)).toBeNull();
    },
  );

  it("proposes the ends of the fish", async () => {
    const photo = await takePhoto(cv, {
      reference: "marker",
      ground: "sand",
      random: seeded(5),
    });
    ort.env.wasm.numThreads = 1; // as in the worker
    const model = await ort.InferenceSession.create(
      readFileSync("models/u2netp.onnx"),
    );
    const reference = findReference(cv, photo)!;
    const ends = (await findEnds(cv, model, photo, reference))!;
    const length = distance(photo.snout, photo.tail);
    for (const real of [photo.snout, photo.tail]) {
      const off = Math.min(...ends.map((end) => distance(end, real)));
      expect(off / length).toBeLessThan(0.05);
    }
  });
});

it("reads the marker that the app prints", async () => {
  const marker = renderToStaticMarkup(createElement(Marker));
  const photo = await toPhoto(
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 180" width="1000" height="900"><rect width="200" height="180" fill="#fff"/><g transform="translate(50 40)">${marker}</g></svg>`,
    ),
  );
  const found = findReference(cv, photo)!;
  expect(found.kind).toBe("marker");
  for (const x of [250, 750]) {
    for (const y of [200, 700]) {
      const off = Math.min(...found.corners.map((c) => distance(c, { x, y })));
      expect(off).toBeLessThan(1);
    }
  }
});

// A photo of a printed board of 5 × 7 squares. Two of the squares measure it
// whole: its corners were marked by hand.
it("gets a real photo right", async () => {
  const photo = await toPhoto("tests/fixtures/printed-board.jpg");
  const [a, b, c, d] = toPoints([213, 57], [441, 91], [419, 433], [103, 379]);
  const squares = [
    toPoints([329, 194], [381, 203], [375, 250], [321, 241]),
    toPoints([267, 232], [321, 241], [312, 292], [255, 283]),
  ];
  for (const square of squares) {
    const { corners } = refineCorners(photo, square, 2.2)!;
    for (const [from, to] of [
      [a, c],
      [b, d],
    ]) {
      const length = measure(corners, { width: 1, height: 1 }, from, to);
      expect(Math.abs(length / Math.hypot(5, 7) - 1)).toBeLessThan(0.025);
    }
  }
  expect(findReference(cv, photo)).toBeNull();
});
