import { expect, test } from "vitest";

import { beat, lookAt, mirror, poseAt, readTrack } from "@/components/ink/move";
import {
  oval,
  readPath,
  sides,
  splitLine,
  through,
  writePath,
} from "@/components/ink/path";

const ends = (d: string) =>
  readPath(d).map(({ points }) => points.slice(-2).map(Math.round));

test("every way of writing a line ends in the same place", () => {
  for (const d of [
    "M10 10L40 30",
    "M10 10l30 20",
    "M10 10H40V30",
    "M10 10h30v20",
    "M10 10C10 20 30 30 40 30",
    "M10 10c0 10 20 20 30 20",
    "M10 10Q20 40 40 30",
    "M10 10q10 30 30 20",
    "M10 10A20 20 0 0 1 40 30",
    "M10 10a20 20 0 1 0 30 20",
    "M10 10S30 30 40 30",
    "M10 10T40 30",
    "M10,10L40,30",
    "M10 10 40 30",
  ])
    expect(ends(d), d).toEqual([[40, 30]]);
});

test("a circle keeps its size", () => {
  const [{ points, isClosed }] = readPath(oval(50, 60, 20));
  expect(isClosed).toBe(true);
  for (let i = 0; i < points.length; i += 6)
    expect(Math.hypot(points[i] - 50, points[i + 1] - 60)).toBeCloseTo(20, 5);
});

test("a line cut in shorter curves goes through the same places", () => {
  const [line] = readPath("M0 0C0 80 120 80 120 0");
  const short = splitLine(line, 30);
  expect(short.points.length).toBeGreaterThan(line.points.length);
  expect(short.points.slice(0, 2)).toEqual([0, 0]);
  expect(short.points.slice(-2)).toEqual([120, 0]);
  // Its highest point, which is where a cut falls.
  const [x, y] = short.points.slice(short.points.length / 2 - 1);
  expect(Math.abs(x - 60)).toBeLessThan(25);
  expect(Math.abs(y - 60)).toBeLessThan(6);
});

test("what is read can be written", () => {
  const d = "M10 10C20 10 30 20 30 30Z";
  expect(writePath([{ ...readPath(d)[0], isClosed: false }])).toBe(
    "M10 10C20 10 30 20 30 30 23.3 23.3 16.7 16.7 10 10",
  );
});

test("a smooth line goes through all its points", () => {
  const points: [number, number][] = [
    [0, 0],
    [10, 20],
    [30, 25],
  ];
  const [line] = readPath(through(points));
  expect([0, 6, 12].map((i) => line.points.slice(i, i + 2))).toEqual(points);
});

test("the sides of something straight are half its width away", () => {
  expect(
    sides([
      [0, 0, 10],
      [0, 50, 10],
    ]),
  ).toEqual([
    [
      [5, 0],
      [5, 50],
    ],
    [
      [-5, 0],
      [-5, 50],
    ],
  ]);
});

test("a track says where a part is", () => {
  const track = "0.5, 1 y-10 linear, 2 y-10, 2.5";
  const heights = [0, 0.5, 0.75, 1.5, 2.5].map((at) => poseAt(track, at, 3).y);
  expect(heights).toEqual([0, 0, -5, -10, 0]);
  expect(() => readTrack("0.5 z3")).toThrow("z3");
});

test("the other side of a movement", () => {
  expect(mirror("0.2, 0.4 x-12 y3 r8 out")).toBe("0.2, 0.4 x12 y3 r-8 out");
});

test("a beat goes from one pose to the next", () => {
  expect(beat(1, 0.5, "y-6", "y0")).toBe("0 y-6, 0.5 y0, 1 y-6");
});

test("a place shows the drawing of its time", () => {
  const eyes = "0.4 shut, 0.6 open";
  expect([0, 0.5, 1].map((at) => lookAt(eyes, "calm", at).to)).toEqual([
    "calm",
    "shut",
    "open",
  ]);
  // At zero there is nothing before.
  expect(lookAt("0 rod", "curl", 0)).toEqual({ from: "curl", to: "rod", t: 1 });
});
