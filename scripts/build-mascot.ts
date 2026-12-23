// Animates the mascot into public/mascot: one strip of frames per gesture. Run
// it with "npm run build:mascot" after changing a pose; the files are committed.
import { mkdirSync, writeFileSync } from "node:fs";
import sharp from "sharp";

import { drawPose, size, type Pose } from "./mascot/draw";

type Prop = NonNullable<Pose["props"]>[number];

type Gesture = {
  ms: number; // how long each frame lasts
  loop?: boolean; // the rest play once and stay in the last frame
  frames: Pose[];
};

const times = (count: number, pose: Pose) =>
  Array.from({ length: count }, () => pose);
const make = <T>(count: number, item: (i: number) => T) =>
  Array.from({ length: count }, (_, i) => item(i));

const happy = { eyes: "happy", mouth: "grin" } satisfies Pose;
const joy = { eyes: "happy", mouth: "smile" } satisfies Pose;
const breath = { tall: 0.965, left: "sway", right: "sway" } satisfies Pose;

const heart = [
  ".rr.rr.",
  "rcrrrrr",
  "rrrrrrr",
  ".rrrrr.",
  "..rrr..",
  "...r...",
];
const smallHeart = ["r.r", "rrr", ".r."];
const zed = ["zzzz", "..z.", ".z..", "zzzz"];
const smallZed = ["zzz", ".z.", "zzz"];
const alert = ["rr", "rr", "rr", "..", "rr"];
const speech = (dots: number) => {
  const line = `kww${"bbw".repeat(dots)}${"www".repeat(3 - dots)}wk`;
  return [
    "..kkkkkkkkkk..",
    ".kwwwwwwwwwwk.",
    "kwwwwwwwwwwwwk",
    line,
    line,
    "kwwwwwwwwwwwwk",
    ".kwwwwwwwwwwk.",
    "..kkwwkkkkkk..",
    "...kwk........",
    "...kk.........",
  ];
};

// A rod from the whisker to its tip, and the line down to the float.
function rod(tip: [x: number, y: number], float?: number): Prop[] {
  const [handX, handY] = [46, 41];
  const steps = Math.max(Math.abs(tip[0] - handX), handY - tip[1]);
  const at = (i: number) =>
    [
      Math.round(handX + ((tip[0] - handX) * i) / steps),
      Math.round(handY + ((tip[1] - handY) * i) / steps),
    ] as const;
  const props: Prop[] = make(steps + 1, (i) => [
    [i < 8 ? "kk" : "o"],
    ...at(i),
  ]);
  if (float === undefined) return props;
  for (let y = tip[1] + 1; y < float; y++) props.push([["s"], tip[0], y]);
  props.push([[".r.", "rrr", "www", ".k."], tip[0] - 1, float]);
  return props;
}

const fishing = { right: "hold" } satisfies Pose;

const gestures: Record<string, Gesture> = {
  idle: {
    ms: 150,
    loop: true,
    frames: [
      ...times(5, {}),
      ...times(5, breath),
      ...times(3, {}),
      { eyes: "shut" },
      ...times(2, {}),
      ...times(5, breath),
      ...times(4, { eyes: "right" }),
      ...times(4, { eyes: "right", ...breath }),
      { eyes: "shut" },
    ],
  },
  hello: {
    ms: 110,
    loop: true,
    frames: [
      ...times(4, {}),
      { right: "out", ...happy },
      ...times(2, { right: "hat", ...happy }),
      { right: "hatUp", hat: [16, -30, 8], ...joy },
      { right: "hatUp", hat: [28, -46, 16], ...joy, tilt: -3 },
      ...times(3, { right: "hatUp", hat: [28, -44, 20], ...joy, tilt: -6 }),
      ...times(3, { right: "hatUp", hat: [28, -48, 12], ...joy, tilt: -3 }),
      ...times(3, { right: "hatUp", hat: [28, -44, 20], ...joy, tilt: -6 }),
      { right: "hatUp", hat: [16, -30, 8], ...joy },
      { right: "hat", ...happy, tall: 0.95 },
      { right: "hat", ...happy },
      { right: "out", ...happy },
      ...times(3, happy),
      ...times(4, {}),
      ...times(4, breath),
      ...times(3, {}),
      { eyes: "shut" },
      ...times(4, breath),
    ],
  },
  jump: {
    ms: 75,
    frames: [
      { tall: 0.9, wide: 1.05 },
      ...times(2, {
        tall: 0.78,
        wide: 1.1,
        left: "low",
        right: "low",
        eyes: "shut",
      }),
      { y: -16, tall: 1.12, wide: 0.93, left: "out", right: "out", ...joy },
      { y: -34, tall: 1.08, wide: 0.95, left: "up", right: "up", ...joy },
      { y: -44, left: "high", right: "high", hat: [0, -14], ...joy },
      { y: -48, left: "high", right: "high", hat: [0, -28, -6], ...joy },
      { y: -44, left: "high", right: "high", hat: [0, -36, 6], ...joy },
      { y: -30, left: "up", right: "up", hat: [0, -48, 10], ...joy },
      { y: -10, left: "up", right: "up", hat: [0, -56, 4], ...joy },
      {
        tall: 0.8,
        wide: 1.1,
        left: "out",
        right: "out",
        hat: [0, -40],
        ...joy,
      },
      { tall: 0.92, left: "out", right: "out", hat: [0, -16], ...joy },
      { tall: 0.86, wide: 1.05, left: "out", right: "out", ...joy },
      { y: -10, tall: 1.04, left: "up", right: "up", ...joy },
      { tall: 0.94, left: "out", right: "out", ...joy },
      ...times(8, { left: "out", right: "out", ...joy }),
    ],
  },
  cheer: {
    ms: 95,
    loop: true,
    frames: make(16, (i) => {
      const beat = Math.sin((i / 8) * Math.PI);
      const up = Math.abs(beat);
      return {
        ...joy,
        y: -Math.round(up * 14),
        tall: 0.94 + up * 0.08,
        tilt: beat * 9,
        left: beat < -0.3 ? "high" : beat > 0.3 ? "bent" : "up",
        right: beat > 0.3 ? "high" : beat < -0.3 ? "bent" : "up",
        behind: make(9, (n) => [
          n % 3 === 0 ? ["yy", "yy"] : n % 3 === 1 ? ["cc"] : ["t", "t"],
          (n * 23 + 5) % 54,
          ((n * 17 + i * 3.5) % 56) | 0,
        ]),
      };
    }),
  },
  nod: {
    ms: 90,
    frames: [
      { tall: 0.9, ...happy },
      { y: -8, right: "up", ...happy },
      { y: -12, right: "up", ...joy },
      { y: -4, right: "up", ...joy },
      { tall: 0.9, right: "up", ...joy },
      { tall: 1.02, right: "up", ...joy },
      ...times(9, { right: "up", ...happy, leftEye: "calm" }),
      { right: "out", ...happy },
      ...times(2, happy),
    ],
  },
  love: {
    ms: 95,
    frames: [
      { tall: 0.9, eyes: "shut" },
      ...make(16, (i): Pose => ({
        eyes: "love",
        mouth: "grin",
        y: i % 6 < 3 ? -5 : 0,
        left: i % 6 < 3 ? "out" : "rest",
        right: i % 6 < 3 ? "out" : "rest",
        props: [
          [heart, 45 - (i % 4 < 2 ? 0 : 1), 24 - i],
          [smallHeart, 5 + (i % 4 < 2 ? 0 : 1), 26 - i],
          [smallHeart, 40, 30 - i],
        ],
      })),
      ...times(2, happy),
    ],
  },
  wave: {
    ms: 120,
    frames: [
      { right: "out", ...happy },
      ...make(8, (i): Pose => ({
        right: i % 2 ? "bent" : "wide",
        tilt: i % 2 ? -3 : 0,
        ...happy,
      })),
      { right: "out", ...happy },
      happy,
    ],
  },
  write: {
    ms: 110,
    frames: [
      { eyes: "down", right: "desk" },
      ...make(12, (i): Pose => ({
        eyes: "down",
        right: i % 2 ? "desk" : "low",
        props: [[speech(1 + (i >> 2)), 40, 12]],
      })),
      ...times(8, { ...happy, props: [[speech(3), 40, 12]] }),
      ...times(2, happy),
    ],
  },
  cast: {
    ms: 90,
    frames: [
      { ...fishing, props: rod([50, 10]) },
      { ...fishing, right: "pull", tilt: -5, props: rod([42, 6]) },
      ...times(3, {
        ...fishing,
        right: "pull",
        tilt: -8,
        eyes: "right",
        props: rod([36, 6]),
      }),
      { ...fishing, tilt: 4, eyes: "wide", props: rod([53, 14]) },
      { ...fishing, tilt: 6, eyes: "wide", props: rod([54, 18], 26) },
      { ...fishing, tilt: 4, eyes: "right", props: rod([54, 16], 38) },
      { ...fishing, eyes: "right", props: rod([54, 14], 48) },
      { ...fishing, eyes: "right", props: rod([54, 12], 52) },
      ...times(3, { ...fishing, eyes: "right", props: rod([54, 12], 49) }),
      ...times(8, { ...fishing, ...happy, props: rod([54, 12], 50) }),
    ],
  },
  fish: {
    ms: 170,
    loop: true,
    frames: make(30, (i): Pose => {
      const bites = i > 22 && i < 28;
      return {
        ...fishing,
        ...(i % 10 > 5 ? { tall: 0.97 } : {}),
        eyes: bites
          ? "wide"
          : i === 8 || i === 20
            ? "shut"
            : i > 11
              ? "right"
              : "calm",
        mouth: bites ? "oh" : i > 27 ? "grin" : "flat",
        props: [
          ...rod(bites ? [54, 15] : [54, 12], bites ? 53 : i % 6 < 3 ? 49 : 50),
          ...(bites ? [[alert, 8, 12] as Prop] : []),
        ],
      };
    }),
  },
  sleep: {
    ms: 200,
    loop: true,
    frames: make(20, (i): Pose => {
      const inhale = Math.sin((i / 10) * Math.PI);
      return {
        eyes: "shut",
        left: "low",
        right: "low",
        tall: 0.95 + inhale * 0.035,
        hat: [-5, 9, -6],
        props: [
          [smallZed, 40 + (i % 10 > 4 ? 1 : 0), 26 - ((i % 20) >> 1)],
          ...(i > 7
            ? [[zed, 45 - (i % 8 > 3 ? 1 : 0), 24 - (i - 8)] as Prop]
            : []),
        ],
      };
    }),
  },
  lost: {
    ms: 200,
    loop: true,
    frames: [
      ...times(5, { eyes: "left", mouth: "sad", hat: [6, 3, 9], tilt: -2 }),
      { eyes: "shut", mouth: "sad", hat: [6, 3, 9] },
      ...times(5, { eyes: "right", mouth: "sad", hat: [9, 5, 13], tilt: 2 }),
      { eyes: "shut", mouth: "sad", hat: [9, 5, 13] },
      ...times(5, {
        eyes: "wide",
        mouth: "sad",
        hat: [8, 4, 11],
        left: "low",
        right: "low",
      }),
      { eyes: "shut", mouth: "sad", hat: [6, 3, 9] },
    ],
  },
};

mkdirSync("public/mascot", { recursive: true });
for (const [name, { frames }] of Object.entries(gestures)) {
  const images = await Promise.all(frames.map(drawPose));
  await sharp({
    create: {
      width: size * frames.length,
      height: size,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite(
      images.map((input, i) => ({
        input,
        raw: { width: size, height: size, channels: 4 },
        left: i * size,
        top: 0,
      })),
    )
    .png({ palette: true, compressionLevel: 9 })
    .toFile(`public/mascot/${name}.png`);
}
// What the component needs to know to play them.
writeFileSync(
  "data/gestures.json",
  JSON.stringify(
    Object.fromEntries(
      Object.entries(gestures).map(([name, { frames, ms, loop = false }]) => [
        name,
        { frames: frames.length, ms, loop },
      ]),
    ),
    null,
    2,
  ) + "\n",
);
console.log(`${Object.keys(gestures).length} gestures drawn`);
