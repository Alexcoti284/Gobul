// Draws every species into public/species. Run it with "npm run build:species"
// after touching a drawing; the SVG files are committed.
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";

import { sides, through } from "../components/ink/path";
import type { SpeciesId } from "../data/catalog";
import {
  barbel,
  dot,
  drawFish,
  every,
  eye,
  flat,
  ink,
  line,
  part,
  ribbon,
  shape,
  svg,
  type Fish,
  type FishOptions,
  type Mood,
  type Point,
} from "./species/draw";

type Options = Partial<FishOptions> & Pick<FishOptions, "colors" | "fins">;

/** Rows of little arcs, for fish with big scales. */
const scales = (fish: Fish, colour: string, start = 0.42, rows = 3) =>
  every(0.3, 0.72, rows)
    .map((share, row) =>
      every(start + (row % 2) * 0.05, 0.9 - (row % 2) * 0.05, 6 - (row % 2))
        .map((t) =>
          line(
            `M${fish.x(t)} ${fish.y(t, share) - 4.5}q5 4.5 0 9`,
            colour,
            2.8,
          ),
        )
        .join(""),
    )
    .join("");

/** The little fins that mackerels and bonitos have before the tail. */
const finlets = (fish: Fish, colour: string, from: number) =>
  every(from, 0.93, 3)
    .map((t) => {
      const [x, top, bottom] = [fish.x(t), fish.top(t), fish.bottom(t)];
      return (
        shape(
          `M${x - 5} ${top + 3}L${x + 4} ${top - 5}L${x + 5} ${top + 3}Z`,
          colour,
          4,
        ) +
        shape(
          `M${x - 5} ${bottom - 3}L${x + 4} ${bottom + 5}L${x + 5} ${bottom - 3}Z`,
          colour,
          4,
        )
      );
    })
    .join("");

/** Barbels, or bits of skin, that hang under the head at these places. */
const beard = (fish: Fish, places: number[], length = 15) =>
  places
    .map((t) => {
      const [x, y] = [fish.x(t), fish.bottom(t)];
      return barbel([
        [x, y - 3],
        [x - 3, y + length * 0.55],
        [x + 1, y + length],
      ]);
    })
    .join("");

/** Teeth that hang from the mouth, at these distances from the lip. */
const teeth = ({ lip: [x, y] }: Fish, places: number[], size = 5) =>
  places
    .map((at) =>
      shape(
        `M${x + at - size * 0.45} ${y + 1.5}L${x + at + size * 0.1} ${y + 1.5 + size}L${x + at + size * 0.6} ${y + 1.5}Z`,
        "#ffffff",
        2,
      ),
    )
    .join("");

/** Deep-bodied fish with one long spiny dorsal: seabreams and the like. */
const bream = (options: Options) =>
  drawFish({
    length: 112,
    height: 74,
    deepest: 0.4,
    belly: 0.47,
    snout: 0.7,
    tip: 5,
    stalk: 17,
    tail: { kind: "fork", span: 28, length: 36 },
    dorsal: [{ from: 0.29, to: 0.88, height: 18, spines: 5 }],
    anal: [{ from: 0.6, to: 0.86, height: 14, shape: "high" }],
    pelvic: { at: 0.4, length: 18 },
    pectoral: { at: 0.37, length: 27, y: 0.62 },
    eye: { at: 0.17, y: 0.4, size: 10.5 },
    mouth: { length: 12, drop: 2 },
    ...options,
  });

/** Long fish with two dorsals: sea bass, zander, mullets. */
const bass = (options: Options) =>
  drawFish({
    length: 130,
    height: 52,
    deepest: 0.38,
    belly: 0.52,
    snout: 0.5,
    tip: 2,
    stalk: 17,
    tail: { kind: "fork", span: 24, length: 34 },
    dorsal: [
      { from: 0.28, to: 0.54, height: 20, spines: 2, shape: "high" },
      { from: 0.6, to: 0.82, height: 17, shape: "high" },
    ],
    anal: [{ from: 0.6, to: 0.82, height: 15, shape: "high" }],
    pelvic: { at: 0.34, length: 18 },
    pectoral: { at: 0.31, length: 22 },
    eye: { at: 0.15, y: 0.38, size: 9.2 },
    mouth: { length: 18, drop: 5 },
    ...options,
  });

/** Freshwater fish with one short dorsal in the middle: barbels, roach, chub. */
const carp = (options: Options) =>
  drawFish({
    length: 122,
    height: 56,
    deepest: 0.4,
    belly: 0.5,
    snout: 0.55,
    tip: 3,
    stalk: 18,
    tail: { kind: "fork", span: 25, length: 35 },
    dorsal: [{ from: 0.4, to: 0.62, height: 22, shape: "high" }],
    anal: [{ from: 0.66, to: 0.84, height: 15, shape: "high" }],
    pelvic: { at: 0.46, length: 18 },
    pectoral: { at: 0.32, length: 22, y: 0.7 },
    eye: { at: 0.15, y: 0.4, size: 9.2 },
    mouth: { length: 10, drop: 2 },
    ...options,
  });

/** Trout, with the little adipose fin near the tail. */
const trout = (options: Options) =>
  carp({
    length: 130,
    height: 52,
    snout: 0.45,
    tail: { kind: "flat", span: 22, length: 30 },
    dorsal: [
      { from: 0.4, to: 0.6, height: 19, shape: "high" },
      { from: 0.8, to: 0.9, height: 10, shape: "round" },
    ],
    mouth: { length: 20, drop: 3 },
    ...options,
  });

/** Fast open-sea fish: mackerels, bonitos. */
const tunny = (options: Options) =>
  drawFish({
    length: 132,
    height: 50,
    deepest: 0.4,
    belly: 0.52,
    snout: 0.42,
    tip: 1,
    stalk: 10,
    tail: { kind: "moon", span: 28, length: 30 },
    dorsal: [
      { from: 0.27, to: 0.5, height: 18, spines: 2, shape: "high" },
      { from: 0.56, to: 0.68, height: 14, shape: "high" },
    ],
    anal: [{ from: 0.58, to: 0.7, height: 13, shape: "high" }],
    pelvic: { at: 0.34, length: 14 },
    pectoral: { at: 0.3, length: 22, y: 0.56 },
    eye: { at: 0.14, y: 0.42, size: 9 },
    mouth: { length: 17, drop: 3 },
    ...options,
  });

type Spine = [...Point, width: number][];

/** Snake-shaped fish, from the places they go through and how wide they are. */
function eel(o: {
  spine: Spine;
  colors: FishOptions["colors"];
  fin: string;
  finHeight: number;
  finFrom: number; // the first place that has it
  marks?: string;
  front: string;
  eye: { at: Point; size: number; iris?: string; mood: Mood };
}) {
  const [back, side, belly] = o.colors;
  const body = ribbon(o.spine);
  const inside = (share: number) =>
    sides(o.spine.map(([x, y, width]) => [x, y, width * share])).map((edge) =>
      through(edge),
    );
  return part(
    "eel",
    [60, 60],
    [
      shape(
        ribbon(
          o.spine.slice(o.finFrom).map(([x, y, width], i) => [
            x,
            y,
            // It starts little by little, and is lower at the very end.
            width + 2 * o.finHeight * [-0.3, 0.7, 1][Math.min(i, 2)],
          ]),
        ),
        o.fin,
      ),
      `<clipPath id="b"><path d="${body}"/></clipPath>`,
      flat(body, side),
      `<g clip-path="url(#b)">`,
      line(inside(0.8)[0], back, 12),
      line(inside(0.9)[1], belly, 9),
      o.marks ?? "",
      "</g>",
      line(body, ink, 5.4),
      o.front,
      eye(o.eye.at, o.eye.size, {
        mood: o.eye.mood,
        iris: o.eye.iris,
        lid: back,
      }),
    ].join(""),
  );
}

/** An arm of an octopus and its family, thinner towards its end. */
const arm = (points: Point[], colour: string, width: number, end = 0.4) =>
  shape(
    ribbon(
      points.map(([x, y], i) => [
        x,
        y,
        width * (1 - (1 - end) * (i / (points.length - 1))),
      ]),
    ),
    colour,
  );

const drawings: Record<SpeciesId, () => string> = {
  "dicentrarchus-labrax": () =>
    bass({
      mood: "cross",
      colors: ["#5f87a3", "#b4cfde", "#f1f8fb"],
      fins: "#7fa6bd",
      marks: (f) => f.stripe(0.46, "#5f87a3", 3, 0.36, 1) + f.gill(0.27),
    }),
  "sparus-aurata": () =>
    bream({
      height: 77,
      snout: 0.95,
      mood: "calm",
      colors: ["#5f88a6", "#bcd6e4", "#f5fafb"],
      fins: "#7ea5be",
      marks: (f) =>
        [0.44, 0.58]
          .map((share) => f.stripe(share, "#93b6ca", 3, 0.5, 1))
          .join("") +
        // The gold band between its eyes.
        flat(
          `M${f.x(0)} ${f.y(0.12, 0.34)}Q${f.x(0.02)} ${f.y(0.1, -0.1)} ${f.x(0.22)} ${f.y(0.22, -0.1)}Q${f.x(0.23)} ${f.y(0.22, 0.14)} ${f.x(0.14)} ${f.y(0.14, 0.2)}Q${f.x(0.08)} ${f.y(0.12, 0.24)} ${f.x(0.06)} ${f.y(0.12, 0.42)}Z`,
          "#f6bd45",
        ) +
        dot(f.x(0.35), f.y(0.35, 0.3), 7, "#35536a") +
        dot(f.x(0.34), f.y(0.35, 0.74), 5, "#f0875f") +
        f.gill(0.3),
    }),
  "diplodus-sargus": () =>
    bream({
      height: 78,
      mood: "calm",
      colors: ["#93a9b3", "#dbe5e6", "#fafcfa"],
      fins: "#5d7685",
      marks: (f) =>
        f.bars(every(0.43, 0.77, 4), 7, "#4b606e", { to: 0.74 }) +
        f.bars([0.95], 12, "#2b3f4d", { to: 0.7, bend: 0 }) +
        f.gill(0.29),
    }),
  "diplodus-vulgaris": () =>
    bream({
      mood: "cross",
      colors: ["#8fa99a", "#d5e3d2", "#f8fbf3"],
      fins: "#57727a",
      marks: (f) =>
        [0.36, 0.5, 0.64]
          .map((share) => f.stripe(share, "#eebb48", 3.6, 0.46, 0.84))
          .join("") +
        f.bars([0.36], 13, "#2b3f4d", { to: 0.46 }) +
        f.bars([0.92], 14, "#2b3f4d", { bend: 0 }) +
        f.gill(0.28),
    }),
  "diplodus-annularis": () =>
    bream({
      length: 106,
      height: 70,
      mood: "wide",
      colors: ["#bdb257", "#ece6a4", "#fdfce9"],
      fins: "#d0c362",
      pelvic: { at: 0.4, length: 18, color: "#f6bd45" },
      anal: [
        { from: 0.6, to: 0.86, height: 14, shape: "high", color: "#f6bd45" },
      ],
      mouth: { length: 11, drop: -2 },
      marks: (f) => f.bars([0.93], 13, "#2b3f4d", { bend: 0 }) + f.gill(0.29),
    }),
  "diplodus-puntazzo": () =>
    bream({
      height: 72,
      snout: 0.1,
      tip: 9,
      mood: "calm",
      colors: ["#8ea3b4", "#d5e0e7", "#f8fbfc"],
      fins: "#51687a",
      mouth: { length: 9, drop: 1 },
      eye: { at: 0.23, y: 0.36, size: 10 },
      pectoral: { at: 0.42, length: 25, y: 0.66 },
      marks: (f) =>
        f.bars(every(0.42, 0.78, 4), 9, "#40566a", { to: 0.8 }) +
        f.bars([0.95], 11, "#2b3f4d", { bend: 0 }) +
        f.gill(0.34),
    }),
  "oblada-melanurus": () =>
    bream({
      length: 118,
      height: 60,
      snout: 0.6,
      tip: 3,
      mood: "wide",
      colors: ["#4f82b0", "#b1d1e8", "#f2f9fd"],
      fins: "#6f9dc2",
      eye: { at: 0.17, y: 0.44, size: 12 },
      mouth: { length: 10, drop: -1 },
      marks: (f) =>
        f.stripe(0.46, "#7fadd0", 3, 0.42, 0.84) +
        f.bars([0.92], 26, "#ffffff", { bend: 0 }) +
        f.bars([0.93], 13, "#203a50", { bend: 0, to: 0.86 }) +
        f.gill(0.31),
    }),
  "lithognathus-mormyrus": () =>
    bream({
      length: 120,
      height: 60,
      snout: 0.04,
      tip: 11,
      deepest: 0.44,
      mood: "sleepy",
      colors: ["#8fa8ad", "#d8e4e0", "#fafcf8"],
      fins: "#a5bcbd",
      mouth: { length: 12, drop: 1 },
      eye: { at: 0.27, y: 0.32, size: 9.4 },
      pectoral: { at: 0.42, length: 24, y: 0.66 },
      marks: (f) =>
        f.bars(every(0.42, 0.92, 7), 4.4, "#5c737c", { to: 0.72, bend: 1 }) +
        f.gill(0.36),
    }),
  "sarpa-salpa": () =>
    bream({
      length: 118,
      height: 62,
      snout: 0.92,
      tip: 2,
      mood: "sleepy",
      colors: ["#6f9a97", "#cfe0d9", "#f6faf4"],
      fins: "#8fb3ac",
      eye: { at: 0.15, y: 0.42, size: 10, iris: "#fbd75e" },
      mouth: { length: 8, drop: 2 },
      marks: (f) =>
        every(0.2, 0.76, 5)
          .map((share) => f.stripe(share, "#efab33", 4, 0.32, 1))
          .join("") + f.gill(0.28),
    }),
  "boops-boops": () =>
    bream({
      length: 126,
      height: 46,
      snout: 0.7,
      tip: 1,
      stalk: 14,
      mood: "wide",
      colors: ["#5ea692", "#c2e0d3", "#f5fbf7"],
      fins: "#8fc0ad",
      dorsal: [{ from: 0.3, to: 0.82, height: 15, spines: 5 }],
      pelvic: { at: 0.38, length: 15 },
      pectoral: { at: 0.32, length: 21, y: 0.64 },
      tail: { kind: "fork", span: 23, length: 32 },
      eye: { at: 0.14, y: 0.45, size: 11.4, iris: "#ffeeb0" },
      mouth: { length: 8, drop: 0 },
      marks: (f) =>
        [0.46, 0.64]
          .map((share) => f.stripe(share, "#eebb48", 3.6, 0.34, 1))
          .join("") + f.gill(0.28),
    }),
  "spondyliosoma-cantharus": () =>
    bream({
      height: 82,
      deepest: 0.42,
      snout: 0.6,
      mood: "cross",
      colors: ["#456a8c", "#86adc9", "#d9e8f1"],
      fins: "#3f6283",
      marks: (f) =>
        f.bars(every(0.46, 0.84, 4), 9, "#5f88a8", { bend: 4 }) + f.gill(0.3),
    }),
  "dentex-dentex": () =>
    bream({
      length: 122,
      height: 72,
      snout: 0.95,
      deepest: 0.33,
      tip: 9,
      mood: "cross",
      colors: ["#6a8ec8", "#cbbfdd", "#f9f2f6"],
      fins: "#dd8799",
      tail: { kind: "fork", span: 27, length: 33 },
      mouth: { length: 24, drop: 2 },
      eye: { at: 0.18, y: 0.34, size: 10 },
      pectoral: { at: 0.37, length: 27, y: 0.66 },
      marks: (f) =>
        f.spots(8, 2.8, "#3f69ad", { from: 0.14, to: 0.46, start: 0.38 }) +
        f.gill(0.31),
      front: (f) => teeth(f, [5, 13], 7),
    }),
  "pagellus-erythrinus": () =>
    bream({
      length: 114,
      height: 66,
      snout: 0.55,
      tip: 5,
      mood: "wide",
      colors: ["#ec7d77", "#f9bcb0", "#feefe9"],
      fins: "#ee8f84",
      mouth: { length: 12, drop: -3 },
      marks: (f) =>
        f.spots(8, 2.6, "#4b83c4", { from: 0.12, to: 0.42, start: 0.38 }) +
        f.gill(0.3),
    }),
  "pagrus-pagrus": () =>
    bream({
      height: 77,
      snout: 0.92,
      tip: 6,
      mood: "calm",
      colors: ["#d65a68", "#f0a3a5", "#fdebe8"],
      fins: "#e07a80",
      tail: { kind: "fork", span: 28, length: 36, tips: "#ffffff" },
      marks: (f) =>
        [0.4, 0.54]
          .map((share) => f.stripe(share, "#fbd3d0", 3.6, 0.44, 1))
          .join("") + f.gill(0.3),
    }),
  "mullus-surmuletus": () =>
    bass({
      length: 122,
      height: 57,
      deepest: 0.32,
      belly: 0.41,
      snout: 0.82,
      tip: 11,
      stalk: 16,
      mood: "wide",
      colors: ["#dd4b3c", "#f68d6d", "#fee3d2"],
      fins: "#f4a55c",
      dorsal: [
        {
          from: 0.28,
          to: 0.52,
          height: 20,
          spines: 2,
          shape: "high",
          color: "#ee7a50",
        },
        { from: 0.6, to: 0.8, height: 15, shape: "high" },
      ],
      eye: { at: 0.19, y: 0.34, size: 9.6 },
      mouth: { length: 10, drop: -2 },
      marks: (f) =>
        [0.42, 0.58]
          .map((share) => f.stripe(share, "#fcd05c", 4.4, 0.36, 1))
          .join("") + f.gill(0.31),
      behind: (f) => beard(f, [0.1, 0.2], 17),
    }),
  "mugil-cephalus": () =>
    bass({
      length: 132,
      height: 48,
      snout: 0.92,
      tip: 0,
      stalk: 20,
      mood: "sleepy",
      colors: ["#567f9b", "#adc9d9", "#f0f7fa"],
      fins: "#7299b2",
      dorsal: [
        { from: 0.36, to: 0.5, height: 17, spines: 2, shape: "high" },
        { from: 0.64, to: 0.8, height: 15, shape: "high" },
      ],
      anal: [{ from: 0.64, to: 0.8, height: 13, shape: "high" }],
      pectoral: { at: 0.3, length: 22, y: 0.5 },
      mouth: { length: 9, drop: 1 },
      eye: { at: 0.14, y: 0.42, size: 9.4, iris: "#fbeebc" },
      marks: (f) =>
        [0.38, 0.54, 0.7]
          .map((share) => f.stripe(share, "#7fa5bd", 3, 0.46, 1))
          .join("") + f.gill(0.26),
    }),
  "serranus-cabrilla": () =>
    bass({
      length: 122,
      height: 55,
      mood: "wide",
      colors: ["#c46f3b", "#f0b877", "#fdf0d8"],
      fins: "#eeb35f",
      dorsal: [{ from: 0.28, to: 0.84, height: 17, spines: 5 }],
      mouth: { length: 14, drop: 1 },
      marks: (f) =>
        f.bars(every(0.42, 0.9, 5), 8, "#a1562b", { to: 0.8 }) +
        f.stripe(0.5, "#fdf0d8", 4.4, 0.34, 1) +
        f.gill(0.28),
    }),
  "serranus-scriba": () =>
    bass({
      length: 116,
      height: 60,
      mood: "calm",
      colors: ["#96699b", "#dcb9cf", "#fbf0f0"],
      fins: "#eeb35f",
      tail: { kind: "flat", span: 22, length: 31, color: "#f8cf4e" },
      dorsal: [
        { from: 0.28, to: 0.86, height: 17, spines: 5, color: "#e79a80" },
      ],
      mouth: { length: 16, drop: 3 },
      marks: (f) =>
        f.bars(every(0.42, 0.9, 4), 10, "#6b4070", { to: 0.8 }) +
        dot(f.x(0.52), f.y(0.52, 0.92), 13, "#5aa0ea") +
        f.gill(0.29),
    }),
  "epinephelus-marginatus": () =>
    bream({
      length: 122,
      height: 74,
      belly: 0.5,
      snout: 0.75,
      tip: 5,
      stalk: 26,
      mood: "sleepy",
      colors: ["#7c4f38", "#ab7750", "#e2bc8c"],
      fins: "#90603f",
      tail: { kind: "round", span: 22, length: 31 },
      dorsal: [
        { from: 0.27, to: 0.86, height: 16, spines: 5, color: "#cb8543" },
      ],
      anal: [{ from: 0.62, to: 0.86, height: 15, shape: "round" }],
      pectoral: { at: 0.38, length: 27, y: 0.68, color: "#c08a59" },
      mouth: { length: 28, drop: 9 },
      eye: { at: 0.19, y: 0.34, size: 9.6 },
      marks: (f) =>
        f.spots(9, 5, "#e2bc8c", {
          from: 0.1,
          to: 0.6,
          start: 0.4,
          seed: 4,
        }) + f.gill(0.32),
    }),
  "scorpaena-scrofa": () =>
    bream({
      length: 112,
      height: 68,
      deepest: 0.34,
      belly: 0.46,
      snout: 0.8,
      tip: 6,
      stalk: 20,
      mood: "cross",
      colors: ["#c5402e", "#ea7452", "#fbd0b1"],
      fins: "#ee8a63",
      tail: { kind: "round", span: 21, length: 30, color: "#f09a72" },
      dorsal: [
        {
          from: 0.26,
          to: 0.66,
          height: 24,
          spines: 4,
          lean: 0.5,
          color: "#dd5a3d",
        },
        { from: 0.66, to: 0.88, height: 18, shape: "round" },
      ],
      anal: [{ from: 0.6, to: 0.82, height: 16, shape: "round" }],
      pectoral: { at: 0.36, length: 36, y: 0.66, color: "#f7ae83" },
      mouth: { length: 25, drop: 8 },
      eye: { at: 0.2, y: 0.28, size: 10, iris: "#ffe3a1" },
      marks: (f) =>
        f.bars([0.48, 0.67, 0.86], 10, "#a8331f", { to: 0.6 }) + f.gill(0.32),
      behind: (f) => beard(f, [0.09, 0.18, 0.27], 8),
    }),
  "scorpaena-porcus": () =>
    bream({
      length: 106,
      height: 66,
      deepest: 0.34,
      belly: 0.48,
      snout: 0.82,
      tip: 6,
      stalk: 20,
      mood: "sleepy",
      colors: ["#6b4a3a", "#a17a60", "#e0c4a3"],
      fins: "#a27b5f",
      tail: { kind: "round", span: 20, length: 28, color: "#ba9271" },
      dorsal: [
        {
          from: 0.27,
          to: 0.66,
          height: 21,
          spines: 4,
          lean: 0.5,
          color: "#7d5a46",
        },
        { from: 0.66, to: 0.88, height: 17, shape: "round" },
      ],
      anal: [{ from: 0.6, to: 0.82, height: 15, shape: "round" }],
      pectoral: { at: 0.36, length: 33, y: 0.66, color: "#c79f7c" },
      mouth: { length: 23, drop: 7 },
      eye: { at: 0.2, y: 0.28, size: 10, iris: "#fbe0a5" },
      marks: (f) =>
        f.bars([0.5, 0.69, 0.87], 10, "#53382c", { to: 0.62 }) + f.gill(0.32),
      // The skin over its eye.
      behind: (f) =>
        barbel(
          [
            [f.x(0.2), f.top(0.2) + 4],
            [f.x(0.17), f.top(0.2) - 6],
            [f.x(0.2), f.top(0.2) - 13],
          ],
          5.4,
        ),
    }),
  "coris-julis": () =>
    drawFish({
      length: 138,
      height: 40,
      deepest: 0.42,
      snout: 0.35,
      stalk: 18,
      mood: "wide",
      colors: ["#1f9c86", "#fff4dd", "#d5f0f2"],
      backTo: 0.36,
      bellyFrom: 0.78,
      fins: "#f6a94f",
      tail: { kind: "round", span: 16, length: 25, color: "#43b8a4" },
      dorsal: [
        { from: 0.4, to: 0.94, height: 11 },
        {
          from: 0.26,
          to: 0.44,
          height: 17,
          spines: 2,
          shape: "high",
          color: "#f2704c",
        },
      ],
      anal: [{ from: 0.5, to: 0.94, height: 11 }],
      pectoral: { at: 0.29, length: 19, y: 0.6 },
      eye: { at: 0.13, y: 0.4, size: 8.4, iris: "#ffe09a" },
      mouth: { length: 10, drop: -2 },
      marks: (f) =>
        line(
          `M${every(0.3, 0.98, 11)
            .map((t, i) => `${f.x(t)} ${f.y(t, i % 2 ? 0.44 : 0.68)}`)
            .join("L")}`,
          "#f2704c",
          5,
        ) + f.gill(0.24),
    }),
  "trachinus-draco": () =>
    drawFish({
      length: 142,
      height: 42,
      deepest: 0.28,
      belly: 0.62,
      snout: 0.7,
      tip: -4,
      stalk: 15,
      mood: "cross",
      colors: ["#b28a3f", "#ecd089", "#fdf6df"],
      fins: "#efd48f",
      tail: { kind: "flat", span: 17, length: 26 },
      dorsal: [
        { from: 0.36, to: 0.95, height: 11 },
        {
          from: 0.2,
          to: 0.35,
          height: 19,
          spines: 2,
          shape: "high",
          color: "#2b3f4d",
        },
      ],
      anal: [{ from: 0.36, to: 0.95, height: 11 }],
      pelvic: { at: 0.22, length: 13 },
      pectoral: { at: 0.29, length: 21, y: 0.66 },
      eye: { at: 0.12, y: 0.24, size: 8.4, iris: "#d4f0c2" },
      mouth: { length: 18, drop: 10 },
      marks: (f) =>
        every(0.42, 0.98, 6)
          .map((t) =>
            line(
              `M${f.x(t)} ${f.y(t, 0.16)}L${f.x(t) - 13} ${f.y(t, 0.84)}`,
              "#9c7430",
              3.4,
            ),
          )
          .join("") + f.gill(0.23),
    }),
  "conger-conger": () =>
    eel({
      spine: [
        [9, 51, 9],
        [18, 46, 22],
        [35, 43, 29],
        [58, 50, 30],
        [84, 66, 28],
        [110, 73, 25],
        [135, 62, 21],
        [157, 48, 17],
        [180, 49, 10],
        [191, 54, 3],
      ],
      colors: ["#4f6d85", "#8fabc0", "#e2ecf2"],
      fin: "#6d8ba3",
      finHeight: 9.5,
      finFrom: 3,
      front:
        line("M8 53Q20 58 34 53", ink, 4.2) +
        part(
          "fin",
          [54, 54],
          shape("M52 53C62 46 74 53 74 62C66 67 55 64 52 53Z", "#6d8ba3"),
        ),
      eye: { at: [29, 40], size: 8.4, mood: "calm" },
    }),
  "muraena-helena": () =>
    eel({
      spine: [
        [10, 46, 20],
        [20, 43, 31],
        [38, 43, 35],
        [62, 55, 34],
        [88, 72, 31],
        [114, 74, 27],
        [138, 59, 22],
        [159, 45, 17],
        [181, 47, 10],
        [191, 52, 3],
      ],
      colors: ["#5a3b2c", "#855c3c", "#a87a4c"],
      fin: "#6f4a34",
      finHeight: 9.5,
      finFrom: 3,
      marks: (
        [
          [50, 40, 4.4],
          [58, 56, 5],
          [70, 50, 3.4],
          [74, 68, 4.4],
          [88, 62, 4.4],
          [94, 78, 5],
          [106, 68, 3.6],
          [114, 80, 4],
          [122, 66, 4.6],
          [136, 60, 4],
          [146, 52, 3.4],
          [156, 46, 3.6],
          [170, 45, 2.8],
        ] as const
      )
        .map(([x, y, r]) => dot(x, y, r, "#f6c653"))
        .join(""),
      front:
        shape("M9 47Q24 45 38 50Q26 58 10 58Q7 52 9 47Z", "#e5644d", 4.2) +
        ["M15 47L18 53L21 47.4Z", "M26 47.6L28.6 53L32 48.8Z"]
          .map((tooth) => shape(tooth, "#ffffff", 2))
          .join(""),
      eye: { at: [33, 35], size: 7.8, mood: "cross", iris: "#fff1bd" },
    }),
  "solea-solea": () => {
    const rim =
      "M14 62C18 38 52 18 96 18C136 18 160 34 172 52L172 68C160 86 136 102 96 102C52 102 18 86 14 62Z";
    const body =
      "M20 62C26 44 56 31 96 31C130 31 154 43 170 55L170 65C154 77 130 89 96 89C56 89 26 80 20 62Z";
    return part(
      "fish",
      [60, 60],
      [
        part(
          "tail",
          [168, 60],
          shape(
            "M162 52C172 52 178 42 188 42C196 50 196 70 188 78C178 78 172 68 162 68Z",
            "#b98a56",
          ),
        ),
        shape(rim, "#b98a56"),
        flat(body, "#dcb27a"),
        line("M66 60C100 58 134 60 166 60", "#b98a56", 3.4),
        dot(80, 44, 7, "#c0935c") +
          dot(112, 78, 8, "#c0935c") +
          dot(116, 43, 6, "#c0935c") +
          dot(144, 72, 6, "#c0935c") +
          dot(142, 49, 5, "#c0935c"),
        line("M20 68Q30 74 38 68", ink, 4.2),
        part(
          "fin",
          [64, 66],
          shape("M62 66C72 58 88 62 88 71C78 78 66 76 62 66Z", "#c0935c"),
        ),
        eye([34, 44], 8.6, { mood: "shy", lid: "#c0935c" }),
        eye([52, 55], 8.6, { mood: "shy", lid: "#c0935c" }),
      ].join(""),
    );
  },
  "sphyraena-sphyraena": () =>
    drawFish({
      length: 150,
      height: 38,
      deepest: 0.5,
      snout: 0.2,
      tip: 1,
      stalk: 13,
      mood: "cross",
      colors: ["#44779a", "#b2d0e1", "#f3f9fc"],
      fins: "#6d9bb8",
      tail: { kind: "fork", span: 22, length: 30 },
      dorsal: [
        { from: 0.4, to: 0.54, height: 16, spines: 2, shape: "high" },
        { from: 0.7, to: 0.86, height: 15, shape: "high" },
      ],
      anal: [{ from: 0.7, to: 0.86, height: 14, shape: "high" }],
      pectoral: { at: 0.38, length: 18 },
      eye: { at: 0.23, y: 0.4, size: 8 },
      mouth: { length: 27, drop: 3 },
      marks: (f) =>
        f.bars(every(0.42, 0.94, 7), 6, "#2f5d7e", { to: 0.5, bend: -1 }) +
        f.gill(0.32),
      front: (f) => teeth(f, [6, 14], 5),
    }),
  "belone-belone": () =>
    drawFish({
      length: 128,
      height: 27,
      deepest: 0.5,
      snout: 0.6,
      stalk: 11,
      mood: "wide",
      colors: ["#2a9c8f", "#aee2d8", "#f5fcfa"],
      backTo: 0.42,
      fins: "#55b8aa",
      tail: { kind: "fork", span: 19, length: 27 },
      dorsal: [{ from: 0.74, to: 0.94, height: 14, shape: "high" }],
      anal: [{ from: 0.72, to: 0.94, height: 14, shape: "high" }],
      pectoral: { at: 0.24, length: 16, y: 0.55 },
      eye: { at: 0.09, y: 0.42, size: 8, iris: "#fff1bd" },
      marks: (f) => f.gill(0.18),
      behind: (f) =>
        shape(
          `M${f.x(0.06)} ${f.axis + 1}L${f.x(-0.27)} ${f.axis + 3}Q${f.x(-0.3)} ${f.axis + 5} ${f.x(-0.27)} ${f.axis + 7}L${f.x(0.06)} ${f.axis + 9}Z`,
          "#aee2d8",
          4.4,
        ) +
        shape(
          `M${f.x(0.06)} ${f.axis - 8}L${f.x(-0.23)} ${f.axis - 2}Q${f.x(-0.26)} ${f.axis} ${f.x(-0.23)} ${f.axis + 2}L${f.x(0.06)} ${f.axis + 3}Z`,
          "#2a9c8f",
          4.4,
        ),
    }),
  "pomatomus-saltatrix": () =>
    bass({
      height: 56,
      snout: 0.6,
      tip: 5,
      mood: "cross",
      colors: ["#2f8fa0", "#a4d5db", "#f1fafb"],
      fins: "#62afbb",
      tail: { kind: "fork", span: 27, length: 35 },
      dorsal: [
        { from: 0.3, to: 0.46, height: 13, spines: 2 },
        { from: 0.5, to: 0.88, height: 19, shape: "high" },
      ],
      anal: [{ from: 0.56, to: 0.88, height: 16, shape: "high" }],
      mouth: { length: 22, drop: 2 },
      marks: (f) =>
        dot(f.x(0.37), f.y(0.37, 0.56), 6, "#1f6473") + f.gill(0.28),
      front: (f) => teeth(f, [6, 14], 5),
    }),
  "trachurus-trachurus": () =>
    bass({
      length: 128,
      height: 49,
      stalk: 11,
      mood: "wide",
      colors: ["#4b9285", "#b5dacf", "#f4fbf8"],
      fins: "#79b3a6",
      dorsal: [
        { from: 0.29, to: 0.46, height: 19, spines: 2, shape: "high" },
        { from: 0.5, to: 0.9, height: 15, shape: "high" },
      ],
      anal: [{ from: 0.56, to: 0.9, height: 14, shape: "high" }],
      pectoral: { at: 0.32, length: 28, y: 0.58 },
      eye: { at: 0.15, y: 0.42, size: 11.4 },
      mouth: { length: 14, drop: 3 },
      marks: (f) =>
        every(0.5, 0.98, 8)
          .map((t) => line(`M${f.x(t)} ${f.y(t, 0.5) - 3}l3 6`, "#2f6f63", 3.6))
          .join("") +
        dot(f.x(0.32), f.y(0.32, 0.34), 4.4, "#1d4a42") +
        f.gill(0.28),
    }),
  "scomber-scombrus": () =>
    tunny({
      mood: "calm",
      colors: ["#2b9aa6", "#c4e4e8", "#f7fcfc"],
      backTo: 0.46,
      fins: "#5fb0b8",
      tail: { kind: "fork", span: 25, length: 32 },
      marks: (f) =>
        every(0.36, 0.96, 8)
          .map((t) =>
            line(`M${f.x(t)} ${f.y(t, -0.04)}q-5 6 0 11t-2 9`, "#0f5563", 4),
          )
          .join("") + f.gill(0.27),
      behind: (f) => finlets(f, "#5fb0b8", 0.76),
    }),
  "scomber-colias": () =>
    tunny({
      mood: "wide",
      colors: ["#4f9f92", "#cde5dc", "#f6fbf8"],
      backTo: 0.42,
      fins: "#83bdb0",
      tail: { kind: "fork", span: 25, length: 32 },
      eye: { at: 0.15, y: 0.44, size: 11 },
      marks: (f) =>
        every(0.38, 0.96, 8)
          .map((t, i) =>
            line(
              `M${f.x(t)} ${f.y(t, -0.04)}q${i % 2 ? 5 : -5} 5 0 10`,
              "#256558",
              3.4,
            ),
          )
          .join("") +
        f.spots(12, 2.2, "#7fb0a4", {
          from: 0.56,
          to: 0.86,
          start: 0.42,
          end: 0.9,
        }) +
        f.gill(0.29),
      behind: (f) => finlets(f, "#83bdb0", 0.76),
    }),
  "sarda-sarda": () =>
    tunny({
      height: 54,
      mood: "cross",
      colors: ["#3a72ac", "#b3cfe6", "#f3f9fd"],
      backTo: 0.42,
      fins: "#5f92c2",
      mouth: { length: 23, drop: 5 },
      marks: (f) =>
        every(0.5, 1, 5)
          .map((t) =>
            line(
              `M${f.x(t)} ${f.y(t, -0.02)}L${f.x(t) - 22} ${f.y(t - 0.17, 0.48)}`,
              "#1d4a7c",
              4,
            ),
          )
          .join("") + f.gill(0.29),
      behind: (f) => finlets(f, "#5f92c2", 0.76),
    }),
  "euthynnus-alletteratus": () =>
    tunny({
      height: 58,
      mood: "cross",
      colors: ["#2f5aa0", "#adc6e6", "#f4f8fd"],
      backTo: 0.42,
      fins: "#4b77b8",
      marks: (f) =>
        every(0.58, 0.96, 5)
          .map((t) =>
            line(`M${f.x(t)} ${f.y(t, -0.04)}q-9 5 -5 11t-7 7`, "#142f63", 3.8),
          )
          .join("") +
        (
          [
            [0.41, 0.8],
            [0.47, 0.87],
            [0.5, 0.75],
          ] as const
        )
          .map(([t, share]) => dot(f.x(t), f.y(t, share), 3, "#2f5aa0"))
          .join("") +
        f.gill(0.29),
      behind: (f) => finlets(f, "#4b77b8", 0.76),
    }),
  "seriola-dumerili": () =>
    bass({
      length: 132,
      height: 58,
      snout: 0.7,
      tip: 4,
      stalk: 13,
      mood: "calm",
      colors: ["#5f8fa6", "#c6dde2", "#f8fbf7"],
      fins: "#c9ab57",
      tail: { kind: "fork", span: 28, length: 35, color: "#b2964b" },
      dorsal: [
        { from: 0.3, to: 0.43, height: 12, spines: 2 },
        { from: 0.46, to: 0.9, height: 19, shape: "high" },
      ],
      anal: [{ from: 0.58, to: 0.9, height: 16, shape: "high" }],
      marks: (f) =>
        f.band(0.42, 0.55, "#f6bd45", 0.24, 1.1) +
        flat(
          `M${f.x(0.02)} ${f.y(0.1, 0.62)}L${f.x(0.24)} ${f.y(0.24, -0.1)}L${f.x(0.33)} ${f.y(0.33, -0.1)}L${f.x(0.14)} ${f.y(0.14, 0.7)}Z`,
          "#3f6275",
        ) +
        f.gill(0.29),
    }),
  "lichia-amia": () =>
    bass({
      length: 130,
      height: 60,
      snout: 0.5,
      tip: 4,
      stalk: 13,
      mood: "cross",
      colors: ["#5a9e8d", "#c6e2d8", "#f7fcf9"],
      fins: "#3f7466",
      tail: { kind: "fork", span: 28, length: 35 },
      dorsal: [
        { from: 0.29, to: 0.42, height: 11, spines: 2, color: "#86bfb0" },
        { from: 0.46, to: 0.9, height: 24, shape: "high" },
      ],
      anal: [{ from: 0.52, to: 0.9, height: 21, shape: "high" }],
      mouth: { length: 22, drop: 5 },
      marks: (f) =>
        line(
          through([
            [f.x(0.34), f.y(0.34, 0.32)],
            [f.x(0.46), f.y(0.46, 0.28)],
            [f.x(0.6), f.y(0.6, 0.58)],
            [f.x(0.76), f.y(0.76, 0.46)],
            [f.x(1.02), f.axis],
          ]),
          "#3f7466",
          3.4,
        ) + f.gill(0.29),
    }),
  "coryphaena-hippurus": () =>
    drawFish({
      length: 136,
      height: 58,
      deepest: 0.2,
      belly: 0.47,
      snout: 1,
      tip: 8,
      stalk: 11,
      mood: "calm",
      colors: ["#1f9fae", "#7fd3a0", "#ffdf66"],
      backTo: 0.3,
      bellyFrom: 0.58,
      fins: "#f6c244",
      tail: { kind: "moon", span: 30, length: 35 },
      dorsal: [{ from: 0.12, to: 0.94, height: 17, color: "#2f7fcf" }],
      anal: [{ from: 0.5, to: 0.94, height: 11, color: "#6fc58f" }],
      pelvic: { at: 0.28, length: 19, color: "#2f7fcf" },
      pectoral: { at: 0.26, length: 23, y: 0.62, color: "#ffe88f" },
      eye: { at: 0.12, y: 0.46, size: 9 },
      mouth: { length: 16, drop: 2 },
      marks: (f) =>
        f.spots(12, 2.4, "#1f74c0", { from: 0.24, to: 0.78, start: 0.38 }) +
        f.gill(0.22),
    }),
  "balistes-capriscus": () =>
    drawFish({
      length: 112,
      height: 78,
      deepest: 0.5,
      belly: 0.5,
      snout: 0.35,
      tip: 2,
      stalk: 21,
      mood: "wide",
      colors: ["#5f8a8c", "#9dc0b8", "#dcebdf"],
      fins: "#74a3a0",
      tail: { kind: "flat", span: 24, length: 31 },
      dorsal: [
        { from: 0.31, to: 0.47, height: 18, spines: 1, shape: "high" },
        { from: 0.56, to: 0.88, height: 20, shape: "high" },
      ],
      anal: [{ from: 0.58, to: 0.88, height: 19, shape: "high" }],
      pectoral: { at: 0.42, length: 19, y: 0.56 },
      eye: { at: 0.27, y: 0.32, size: 9.6 },
      mouth: { length: 9, drop: -1 },
      marks: (f) =>
        f.bars([0.5, 0.68, 0.85], 12, "#7ba7a4", { bend: 4 }) +
        f.spots(9, 2.4, "#4fb6dd", { from: 0.1, to: 0.5, start: 0.42 }) +
        f.gill(0.38),
      front: (f) => teeth(f, [3, 9], 6),
    }),
  "argyrosomus-regius": () =>
    bass({
      length: 134,
      height: 54,
      snout: 0.5,
      tip: 5,
      belly: 0.48,
      mood: "calm",
      colors: ["#8f7f8e", "#dccfd2", "#fbf7f3"],
      fins: "#ab8f86",
      tail: { kind: "flat", span: 20, length: 29 },
      dorsal: [
        { from: 0.28, to: 0.5, height: 19, spines: 2, shape: "high" },
        { from: 0.53, to: 0.9, height: 14 },
      ],
      anal: [{ from: 0.66, to: 0.8, height: 14, shape: "high" }],
      eye: { at: 0.16, y: 0.36, size: 9.2, iris: "#fff1c9" },
      marks: (f) =>
        every(0.4, 0.98, 8)
          .map((t) => dot(f.x(t), f.y(t, 0.44), 2.8, "#f0ad3f"))
          .join("") + f.gill(0.28),
    }),
  "octopus-vulgaris": () => {
    const [skin, shade] = ["#e5765a", "#bb5139"];
    // An arm on the right and the same one, in a mirror, on the left.
    const pair = (
      points: Point[],
      colour: string,
      width: number,
      suckers: Point[] = [],
    ) =>
      [-1, 1]
        .map((side) => {
          const place = ([x, y]: Point): Point => [100 + side * x, y];
          return part(
            side < 0 ? "left" : "right",
            place(points[0]),
            arm(points.map(place), colour, width) +
              suckers
                .map((sucker) => dot(...place(sucker), 2.6, "#ffd9c4"))
                .join(""),
          );
        })
        .join("");
    return part(
      "fish",
      [100, 60],
      [
        pair(
          [
            [18, 70],
            [42, 72],
            [60, 58],
            [64, 40],
            [54, 32],
          ],
          shade,
          17,
        ),
        pair(
          [
            [8, 78],
            [12, 94],
            [22, 108],
            [36, 110],
          ],
          shade,
          17,
        ),
        pair(
          [
            [16, 74],
            [34, 90],
            [58, 94],
            [78, 84],
            [78, 70],
          ],
          skin,
          19,
          [
            [42, 92],
            [56, 95],
            [69, 90],
          ],
        ),
        shape(
          "M100 8C128 8 138 26 134 44C131 56 130 64 126 76C116 86 84 86 74 76C70 64 69 56 66 44C62 26 72 8 100 8Z",
          skin,
        ),
        flat(
          "M80 22C86 14 98 12 106 14C96 18 86 26 84 40C78 38 76 28 80 22Z",
          "#f4a78f",
        ),
        eye([85, 54], 10.4, { mood: "calm", lid: shade }),
        eye([115, 54], 10.4, { mood: "calm", lid: shade }),
        line("M93 72Q100 76 107 72", ink, 4.2),
      ].join(""),
    );
  },
  "sepia-officinalis": () => {
    const [skin, shade] = ["#c08a5f", "#8a5a3c"];
    const mantle =
      "M74 60C74 38 98 28 126 28C158 28 182 42 184 60C182 78 158 92 126 92C98 92 74 82 74 60Z";
    return part(
      "fish",
      [80, 60],
      [
        part(
          "skirt",
          [100, 60],
          shape(
            "M70 60C68 30 96 16 128 16C166 16 194 36 196 60C194 84 166 104 128 104C96 104 68 90 70 60Z",
            "#ecd3b0",
          ),
        ),
        `<clipPath id="b"><path d="${mantle}"/></clipPath>`,
        flat(mantle, skin),
        `<g clip-path="url(#b)">`,
        line(
          "M100 24q-7 14 1 24M100 96q-7 -14 1 -24M122 22q-8 16 1 28M122 98q-8 -16 1 -28M144 24q-7 16 1 26M144 96q-7 -16 1 -26M165 30q-6 12 0 20M165 90q-6 -12 0 -20",
          shade,
          5.4,
        ),
        "</g>",
        line(mantle, ink),
        arm(
          [
            [50, 46],
            [30, 36],
            [12, 40],
          ],
          shade,
          14,
        ),
        arm(
          [
            [50, 76],
            [30, 84],
            [12, 80],
          ],
          shade,
          14,
        ),
        arm(
          [
            [48, 54],
            [26, 50],
            [8, 55],
          ],
          skin,
          15,
        ),
        arm(
          [
            [48, 68],
            [26, 70],
            [8, 67],
          ],
          skin,
          15,
        ),
        shape(
          "M82 42C68 34 48 38 42 50C38 60 40 74 50 80C62 86 78 84 86 76C90 66 90 52 82 42Z",
          skin,
        ),
        eye([64, 56], 11, { mood: "calm", lid: shade }),
        line("M52 74Q59 78 66 74", ink, 4.2),
      ].join(""),
    );
  },
  "loligo-vulgaris": () => {
    const [skin, shade] = ["#fbc3bb", "#ee8f8c"];
    const mantle =
      "M72 60C72 46 84 41 100 41C134 41 166 50 192 60C166 70 134 79 100 79C84 79 72 74 72 60Z";
    return part(
      "fish",
      [80, 60],
      [
        part(
          "skirt",
          [140, 60],
          shape(
            "M124 48C138 26 158 18 168 26C175 38 184 51 193 60C184 69 175 82 168 94C158 102 138 94 124 72Z",
            shade,
          ),
        ),
        ...[-1, 1].map((sign) =>
          shape(
            through(
              (
                [
                  [56, 4],
                  [36, 20],
                  [20, 22],
                  [6, 25],
                  [6, 14],
                  [20, 13],
                  [34, 11],
                  [54, -2],
                ] as Point[]
              ).map(([x, y]): Point => [x, 60 + sign * y]),
              true,
            ),
            shade,
            4.4,
          ),
        ),
        arm(
          [
            [56, 54],
            [38, 52],
            [22, 54],
          ],
          skin,
          11,
        ),
        arm(
          [
            [56, 66],
            [38, 68],
            [22, 66],
          ],
          skin,
          11,
        ),
        `<clipPath id="b"><path d="${mantle}"/></clipPath>`,
        flat(mantle, skin),
        `<g clip-path="url(#b)">`,
        flat("M60 62C86 48 140 47 198 60L196 36L60 36Z", shade),
        ...(
          [
            [92, 66],
            [108, 70],
            [122, 64],
            [138, 67],
            [154, 62],
          ] as Point[]
        ).map(([x, y]) => dot(x, y, 2.6, "#d8605f")),
        "</g>",
        line(mantle, ink),
        shape(
          "M78 44C66 40 52 44 48 54C46 64 50 74 60 78C70 80 80 78 84 72C87 62 86 50 78 44Z",
          skin,
        ),
        eye([65, 57], 10.6, { mood: "wide", lid: shade }),
      ].join(""),
    );
  },
  "silurus-glanis": () =>
    drawFish({
      length: 146,
      height: 48,
      deepest: 0.2,
      belly: 0.54,
      snout: 1,
      stalk: 14,
      mood: "calm",
      colors: ["#4f8bb8", "#8fc0e0", "#e3f0f8"],
      backTo: 0.48,
      bellyFrom: 0.76,
      fins: "#6aa3cb",
      tail: { kind: "round", span: 16, length: 25 },
      dorsal: [{ from: 0.32, to: 0.44, height: 16, shape: "high" }],
      anal: [{ from: 0.44, to: 0.99, height: 11 }],
      pectoral: { at: 0.29, length: 23, y: 0.74 },
      eye: { at: 0.14, y: 0.34, size: 7.4 },
      mouth: { length: 32, drop: 2 },
      marks: (f) =>
        f.spots(9, 4, "#3f76a3", { from: 0.1, to: 0.5, start: 0.4, seed: 2 }),
      behind: (f) =>
        barbel(
          [
            [f.x(0.03), f.axis - 6],
            [f.x(-0.06), f.axis - 22],
            [f.x(-0.02), f.axis - 40],
            [f.x(0.07), f.axis - 46],
          ],
          5.4,
        ) + beard(f, [0.13]),
      front: (f) =>
        barbel(
          [
            [f.x(0.03), f.axis + 2],
            [f.x(-0.07), f.axis + 14],
            [f.x(-0.06), f.axis + 32],
            [f.x(0.03), f.axis + 42],
          ],
          5.4,
        ),
    }),
  "cyprinus-carpio": () =>
    carp({
      length: 116,
      height: 72,
      belly: 0.48,
      tip: 7,
      stalk: 22,
      mood: "sleepy",
      colors: ["#a3752e", "#e0ac54", "#fbe8b4"],
      fins: "#bd8736",
      tail: { kind: "fork", span: 28, length: 36 },
      dorsal: [{ from: 0.34, to: 0.84, height: 18, shape: "high" }],
      pectoral: { at: 0.34, length: 25, y: 0.74 },
      eye: { at: 0.17, y: 0.4, size: 9.6 },
      marks: (f) => scales(f, "#b98330") + f.gill(0.29),
      behind: (f) => beard(f, [0.06, 0.15]),
    }),
  "luciobarbus-graellsii": () =>
    carp({
      length: 130,
      height: 52,
      snout: 0.4,
      tip: 7,
      belly: 0.48,
      mood: "calm",
      colors: ["#8f8a3f", "#d2c877", "#faf5d6"],
      fins: "#d09a55",
      marks: (f) => scales(f, "#a8a04f", 0.4) + f.gill(0.27),
      behind: (f) => beard(f, [0.02, 0.12], 17),
    }),
  "luciobarbus-comizo": () =>
    carp({
      length: 138,
      height: 47,
      snout: 0.1,
      deepest: 0.44,
      tip: 6,
      belly: 0.48,
      mood: "shy",
      colors: ["#6f9468", "#b9d2a4", "#f5f9e8"],
      fins: "#93b283",
      eye: { at: 0.2, y: 0.38, size: 8.8 },
      mouth: { length: 14, drop: 1 },
      pectoral: { at: 0.36, length: 21, y: 0.72 },
      marks: (f) => scales(f, "#86a978", 0.44) + f.gill(0.31),
      behind: (f) => beard(f, [0.03, 0.12], 17),
    }),
  "micropterus-salmoides": () =>
    bass({
      length: 122,
      height: 60,
      snout: 0.55,
      tip: 5,
      stalk: 21,
      mood: "cross",
      colors: ["#5c8f3c", "#b4d177", "#f8fbe0"],
      fins: "#83b055",
      tail: { kind: "flat", span: 24, length: 31 },
      dorsal: [
        { from: 0.29, to: 0.56, height: 16, spines: 3 },
        { from: 0.58, to: 0.84, height: 21, shape: "round" },
      ],
      anal: [{ from: 0.62, to: 0.84, height: 17, shape: "round" }],
      mouth: { length: 31, drop: 9 },
      eye: { at: 0.18, y: 0.34, size: 9.4 },
      marks: (f) => {
        const edge = (sign: -1 | 1) =>
          every(0.34, 1.06, 9).map((t, i): Point => [
            f.x(t),
            f.y(t, 0.5) + sign * (i % 2 ? 6 : 2.6),
          ]);
        return (
          flat(through([...edge(-1), ...edge(1).reverse()], true), "#33601f") +
          f.gill(0.31)
        );
      },
    }),
  "esox-lucius": () =>
    drawFish({
      length: 146,
      height: 44,
      deepest: 0.5,
      belly: 0.52,
      snout: 0.1,
      tip: 3,
      stalk: 17,
      mood: "cross",
      colors: ["#4f8240", "#9cc46c", "#f6f8d8"],
      fins: "#c9a14e",
      tail: { kind: "fork", span: 22, length: 31 },
      dorsal: [{ from: 0.7, to: 0.92, height: 20, shape: "round" }],
      anal: [{ from: 0.72, to: 0.92, height: 17, shape: "round" }],
      pelvic: { at: 0.54, length: 16 },
      pectoral: { at: 0.34, length: 18, y: 0.76 },
      eye: { at: 0.21, y: 0.34, size: 8.2, iris: "#ffe99a" },
      mouth: { length: 27, drop: 3 },
      marks: (f) =>
        f.spots(16, 3.4, "#e7f0ae", {
          from: 0.12,
          to: 0.7,
          start: 0.38,
          end: 0.97,
        }) + f.gill(0.3),
      front: (f) => teeth(f, [6, 14], 5),
    }),
  "sander-lucioperca": () =>
    bass({
      length: 136,
      height: 50,
      snout: 0.3,
      mood: "wide",
      colors: ["#5f8f78", "#b2d0b8", "#f6faf0"],
      fins: "#8fb69a",
      mouth: { length: 23, drop: 4 },
      eye: { at: 0.17, y: 0.4, size: 9.8, iris: "#e8f7c8" },
      marks: (f) =>
        f.bars(every(0.42, 0.94, 6), 7, "#3d6a54", { to: 0.58 }) + f.gill(0.29),
      front: (f) => teeth(f, [6, 14], 5),
    }),
  "perca-fluviatilis": () =>
    bass({
      length: 116,
      height: 63,
      belly: 0.46,
      snout: 0.5,
      tip: 6,
      mood: "calm",
      colors: ["#6f9e34", "#cbd65f", "#fcf8d8"],
      fins: "#ee6340",
      dorsal: [
        {
          from: 0.27,
          to: 0.58,
          height: 21,
          spines: 3,
          shape: "high",
          color: "#93aa50",
        },
        { from: 0.6, to: 0.84, height: 16, shape: "high", color: "#93aa50" },
      ],
      pectoral: { at: 0.34, length: 23, y: 0.68, color: "#f8c45f" },
      mouth: { length: 18, drop: 4 },
      marks: (f) =>
        f.bars(every(0.41, 0.9, 5), 9, "#3f6b1f", { to: 0.8 }) + f.gill(0.29),
    }),
  "salmo-trutta": () =>
    trout({
      mood: "calm",
      colors: ["#9b6c2e", "#e6b45f", "#fdf0cb"],
      fins: "#d99a4b",
      marks: (f) =>
        f.spots(8, 3, "#5a3b17", { from: 0.08, to: 0.36, start: 0.36 }) +
        every(0.42, 0.9, 5)
          .map((t, i) => {
            const y = f.y(t, i % 2 ? 0.66 : 0.52);
            return dot(f.x(t), y, 5, "#fdf0cb") + dot(f.x(t), y, 3, "#e23f2c");
          })
          .join("") +
        f.gill(0.27),
    }),
  "oncorhynchus-mykiss": () =>
    trout({
      mood: "wide",
      colors: ["#4f9583", "#c5e2d6", "#f8fcf9"],
      fins: "#7fb8a4",
      mouth: { length: 18, drop: -1 },
      marks: (f) =>
        f.band(0.42, 0.62, "#f58e95", 0.06, 1.1) +
        f.spots(14, 2.4, "#1f4a3e", {
          from: 0.06,
          to: 0.42,
          start: 0.34,
          end: 0.98,
        }) +
        f.gill(0.27),
      front: (f) =>
        [
          [10, -9],
          [11, 9],
          [19, 0],
        ]
          .map(([x, y]) => dot(f.end + x, f.axis + y, 2.2, "#1f4a3e"))
          .join(""),
    }),
  "tinca-tinca": () =>
    carp({
      length: 118,
      height: 63,
      stalk: 27,
      snout: 0.65,
      tip: 5,
      mood: "sleepy",
      colors: ["#5a7f35", "#a9bd4f", "#f3e193"],
      fins: "#5f7a3c",
      tail: { kind: "flat", span: 23, length: 29 },
      dorsal: [{ from: 0.42, to: 0.66, height: 22, shape: "round" }],
      anal: [{ from: 0.66, to: 0.86, height: 17, shape: "round" }],
      eye: { at: 0.17, y: 0.4, size: 9, iris: "#ff9152" },
      marks: (f) => f.stripe(0.46, "#7f9a3c", 3, 0.42, 1) + f.gill(0.29),
      behind: (f) => beard(f, [0.05], 11),
    }),
  "alburnus-alburnus": () =>
    carp({
      length: 128,
      height: 40,
      belly: 0.56,
      snout: 0.45,
      tip: -2,
      stalk: 13,
      mood: "wide",
      colors: ["#3f9ba6", "#cbe6ec", "#fafdfe"],
      backTo: 0.3,
      fins: "#94c4cc",
      dorsal: [{ from: 0.5, to: 0.68, height: 18, shape: "high" }],
      anal: [{ from: 0.6, to: 0.84, height: 15, shape: "high" }],
      pelvic: { at: 0.44, length: 14 },
      pectoral: { at: 0.3, length: 20 },
      eye: { at: 0.13, y: 0.42, size: 10 },
      mouth: { length: 10, drop: 4 },
      marks: (f) => f.stripe(0.36, "#6fc3cc", 3.6, 0.3, 1) + f.gill(0.25),
    }),
  "carassius-auratus": () =>
    carp({
      length: 108,
      height: 70,
      snout: 0.65,
      tip: 5,
      stalk: 21,
      mood: "wide",
      colors: ["#ec7a26", "#ffb041", "#ffe9ac"],
      fins: "#fb953a",
      tail: { kind: "fork", span: 30, length: 38 },
      dorsal: [{ from: 0.34, to: 0.84, height: 19, shape: "high" }],
      eye: { at: 0.18, y: 0.4, size: 10.6 },
      mouth: { length: 11, drop: -3 },
      marks: (f) => scales(f, "#ea7f24", 0.44) + f.gill(0.31),
    }),
  "scardinius-erythrophthalmus": () =>
    carp({
      length: 110,
      height: 66,
      belly: 0.52,
      snout: 0.55,
      tip: 1,
      mood: "wide",
      colors: ["#84993f", "#e3d274", "#fdf8d9"],
      fins: "#ea4f2f",
      dorsal: [
        { from: 0.48, to: 0.7, height: 21, shape: "high", color: "#c9632f" },
      ],
      mouth: { length: 10, drop: 5 },
      eye: { at: 0.17, y: 0.42, size: 10, iris: "#ffc65c" },
      marks: (f) => scales(f, "#c3ad4a", 0.42) + f.gill(0.29),
    }),
  "rutilus-rutilus": () =>
    carp({
      length: 114,
      height: 62,
      mood: "calm",
      colors: ["#4d8aa8", "#bdd8e4", "#f7fbfc"],
      fins: "#f07d4b",
      dorsal: [
        { from: 0.4, to: 0.62, height: 21, shape: "high", color: "#8fa9ac" },
      ],
      eye: { at: 0.16, y: 0.4, size: 9.8, iris: "#ff8c6a" },
      marks: (f) => scales(f, "#8db7ca", 0.42) + f.gill(0.29),
    }),
  "squalius-laietanus": () =>
    carp({
      length: 128,
      height: 50,
      snout: 0.7,
      tip: 2,
      mood: "calm",
      colors: ["#5a7d92", "#b9d0d9", "#f6fafa"],
      fins: "#e0a171",
      dorsal: [
        { from: 0.44, to: 0.62, height: 19, shape: "high", color: "#7798a8" },
      ],
      tail: { kind: "fork", span: 24, length: 34, color: "#7798a8" },
      mouth: { length: 16, drop: 3 },
      marks: (f) => scales(f, "#86a8b7", 0.4) + f.gill(0.27),
    }),
  "ameiurus-melas": () =>
    drawFish({
      length: 122,
      height: 58,
      deepest: 0.34,
      belly: 0.52,
      snout: 0.85,
      tip: 4,
      stalk: 22,
      mood: "sleepy",
      colors: ["#4b5040", "#85885f", "#f1e4a8"],
      backTo: 0.44,
      bellyFrom: 0.7,
      fins: "#626750",
      tail: { kind: "flat", span: 21, length: 28 },
      dorsal: [
        { from: 0.31, to: 0.46, height: 20, shape: "high" },
        { from: 0.76, to: 0.88, height: 11, shape: "round" },
      ],
      anal: [{ from: 0.58, to: 0.88, height: 15, shape: "round" }],
      pectoral: { at: 0.33, length: 22, y: 0.78 },
      eye: { at: 0.17, y: 0.36, size: 8 },
      mouth: { length: 22, drop: 2 },
      marks: (f) => f.gill(0.29),
      behind: (f) =>
        barbel([
          [f.x(0.06), f.axis - 8],
          [f.x(-0.02), f.axis - 21],
          [f.x(-0.08), f.axis - 25],
        ]) + beard(f, [0.11, 0.21]),
      front: (f) =>
        barbel([
          [f.x(0.03), f.axis + 5],
          [f.x(-0.08), f.axis + 14],
          [f.x(-0.1), f.axis + 28],
        ]),
    }),
  "lepomis-gibbosus": () =>
    bream({
      length: 104,
      height: 80,
      deepest: 0.46,
      belly: 0.5,
      snout: 0.55,
      tip: 3,
      stalk: 20,
      mood: "wide",
      colors: ["#2f9c93", "#b9c85a", "#ffab45"],
      bellyFrom: 0.62,
      fins: "#74b08a",
      tail: { kind: "flat", span: 23, length: 30 },
      dorsal: [
        { from: 0.3, to: 0.6, height: 15, spines: 3 },
        { from: 0.6, to: 0.9, height: 20, shape: "round" },
      ],
      anal: [{ from: 0.62, to: 0.9, height: 17, shape: "round" }],
      eye: { at: 0.21, y: 0.4, size: 10.4 },
      mouth: { length: 10, drop: -2 },
      marks: (f) =>
        f.spots(10, 3.4, "#ee7a35", { from: 0.16, to: 0.58, start: 0.48 }) +
        [0.68, 0.82]
          .map((share) =>
            line(
              `M${f.x(0.08)} ${f.y(0.14, share)}q8 -5 14 0t12 -2`,
              "#2aa3d4",
              3.4,
            ),
          )
          .join("") +
        f.gill(0.33) +
        dot(f.x(0.42), f.y(0.42, 0.4), 6.6, "#123a44") +
        dot(f.x(0.47), f.y(0.47, 0.4), 3.4, "#ef452e"),
    }),
  "anguilla-anguilla": () =>
    eel({
      spine: [
        [9, 79, 8],
        [18, 75, 18],
        [35, 71, 24],
        [58, 59, 25],
        [84, 45, 24],
        [110, 45, 22],
        [134, 59, 19],
        [157, 72, 15],
        [180, 67, 10],
        [191, 60, 3],
      ],
      colors: ["#5d7f35", "#a8be5c", "#f6edb0"],
      fin: "#83a048",
      finHeight: 9.5,
      finFrom: 4,
      front:
        line("M8 81Q18 86 30 80", ink, 4.2) +
        part(
          "fin",
          [50, 66],
          shape("M48 67C55 58 68 60 70 68C64 75 53 76 48 67Z", "#83a048"),
        ),
      eye: { at: [27, 69], size: 7.8, mood: "sleepy" },
    }),
  "parachondrostoma-miegii": () =>
    carp({
      length: 126,
      height: 46,
      snout: 0.6,
      tip: 4,
      stalk: 15,
      mood: "shy",
      colors: ["#6b9180", "#cbe0d0", "#f9fcf6"],
      backTo: 0.32,
      fins: "#efa45c",
      dorsal: [
        { from: 0.42, to: 0.6, height: 19, shape: "high", color: "#9ab69e" },
      ],
      tail: { kind: "fork", span: 23, length: 33, color: "#9ab69e" },
      mouth: { length: 8, drop: 4 },
      marks: (f) => f.band(0.4, 0.55, "#557a68", 0.34, 1.1) + f.gill(0.27),
    }),
};

mkdirSync("public/species", { recursive: true });
const files = Object.entries(drawings).map(([id, draw], take) => {
  const file = svg(draw(), take);
  writeFileSync(`public/species/${id}.svg`, file);
  return file;
});
const version = createHash("sha256")
  .update(files.sort().join(""))
  .digest("hex");
writeFileSync(
  "data/species-art.ts",
  `// Written by "npm run build:species". It goes in the address of each drawing, so
// that nobody keeps seeing the old ones after a change.
export const ART_VERSION = "${version.slice(0, 8)}";
`,
);
console.log(`${files.length} species drawn`);
