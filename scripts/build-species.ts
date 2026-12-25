// Draws every species into public/species. Run it with "npm run build:species"
// after touching a drawing; the SVG files are committed.
import { mkdirSync, writeFileSync } from "node:fs";

import type { SpeciesId } from "../data/catalog";
import {
  circle,
  curve,
  drawFish,
  eye,
  line,
  opacity,
  ribbon,
  shape,
  svg,
  type Fish,
  type FishOptions,
  type Point,
} from "./species/draw";

type Coat = [back: string, side: string, belly: string];

const ink = "#22384a";

const every = (from: number, to: number, count: number) =>
  Array.from(
    { length: count },
    (_, i) => from + ((to - from) * i) / (count - 1),
  );

// Curved line behind the head.
const gill = (fish: Fish, at: number, color = ink, strength = 0.28) =>
  line(
    `M${fish.x(at - 0.015)} ${fish.y(at, 0.22)}Q${fish.x(at + 0.05)} ${fish.y(at, 0.55)} ${fish.x(at - 0.03)} ${fish.y(at, 0.88)}`,
    color,
    2,
    opacity(strength),
  );

// Rows of little arcs, for fish with big scales.
const scales = (fish: Fish, color: string, start = 0.3, end = 0.94, rows = 5) =>
  `<g fill="none" stroke="${color}" stroke-width="1.3" stroke-linecap="round" opacity=".5">` +
  every(0.2, 0.8, rows)
    .map((share, row) => {
      const count = 11 - (row % 2);
      return every(start + (row % 2) * 0.03, end - (row % 2) * 0.03, count)
        .map((t) => {
          const [x, y] = [fish.x(t), fish.y(t, share)];
          return `<path d="M${x.toFixed(1)} ${(y - 3).toFixed(1)}q3.6 3 0 6"/>`;
        })
        .join("");
    })
    .join("") +
  "</g>";

const finlets = (fish: Fish, color: string, from: number, count = 6) =>
  every(from, 0.97, count)
    .map(
      (t) =>
        shape(`M${fish.x(t) - 3} ${fish.top(t) + 1}l7 -5l1 6z`, color) +
        shape(`M${fish.x(t) - 3} ${fish.bottom(t) - 1}l7 5l1 -6z`, color),
    )
    .join("");

const barbel = (points: Point[], color: string, width = 2.4) =>
  line(curve(points), color, width);

// Deep-bodied fish with one long spiny dorsal: seabreams and the like.
function bream(
  options: Partial<FishOptions> & Pick<FishOptions, "colors" | "fins">,
) {
  return drawFish({
    length: 120,
    height: 58,
    deepest: 0.36,
    belly: 0.46,
    snout: 0.7,
    tip: 5,
    stalk: 11,
    tail: { kind: "fork", span: 25, length: 33 },
    dorsal: [{ from: 0.33, to: 0.88, height: 13, spines: 11, shape: "even" }],
    anal: [{ from: 0.62, to: 0.87, height: 10, shape: "even" }],
    pelvic: { at: 0.38, length: 19 },
    pectoral: { at: 0.31, length: 30, y: 0.62 },
    eye: { at: 0.15, y: 0.36, size: 6 },
    mouth: { length: 11, drop: 4 },
    ...options,
  });
}

// Long fish with two dorsals: sea bass, zander, mullets.
function bass(
  options: Partial<FishOptions> & Pick<FishOptions, "colors" | "fins">,
) {
  return drawFish({
    length: 138,
    height: 37,
    deepest: 0.38,
    belly: 0.52,
    snout: 0.42,
    tip: 1,
    stalk: 12,
    tail: { kind: "fork", span: 21, length: 29 },
    dorsal: [
      { from: 0.33, to: 0.53, height: 16, spines: 8, shape: "round" },
      { from: 0.58, to: 0.78, height: 13, shape: "high" },
    ],
    anal: [{ from: 0.62, to: 0.78, height: 12, shape: "high" }],
    pelvic: { at: 0.32, length: 17 },
    pectoral: { at: 0.27, length: 20 },
    eye: { at: 0.13, y: 0.34, size: 5 },
    mouth: { length: 17, drop: 5 },
    ...options,
  });
}

// Freshwater fish with one short dorsal in the middle: barbels, roach, chub.
function carp(
  options: Partial<FishOptions> & Pick<FishOptions, "colors" | "fins">,
) {
  return drawFish({
    length: 134,
    height: 38,
    deepest: 0.38,
    belly: 0.5,
    snout: 0.45,
    tip: 2,
    stalk: 13,
    tail: { kind: "fork", span: 22, length: 32 },
    dorsal: [{ from: 0.44, to: 0.6, height: 20, shape: "high" }],
    anal: [{ from: 0.72, to: 0.84, height: 14, shape: "high" }],
    pelvic: { at: 0.5, length: 18 },
    pectoral: { at: 0.24, length: 20, y: 0.72 },
    eye: { at: 0.12, y: 0.36, size: 4.6 },
    mouth: { length: 8, drop: 3 },
    ...options,
  });
}

// Fast open-sea fish: mackerels, bonitos.
function tunny(
  options: Partial<FishOptions> & Pick<FishOptions, "colors" | "fins">,
) {
  return drawFish({
    length: 142,
    height: 36,
    deepest: 0.4,
    belly: 0.52,
    snout: 0.28,
    stalk: 5,
    tail: { kind: "moon", span: 25, length: 26 },
    dorsal: [
      { from: 0.32, to: 0.52, height: 14, spines: 8, shape: "high" },
      { from: 0.62, to: 0.71, height: 9, shape: "high" },
    ],
    anal: [{ from: 0.65, to: 0.74, height: 9, shape: "high" }],
    pelvic: { at: 0.3, length: 12 },
    pectoral: { at: 0.25, length: 19, y: 0.5 },
    eye: { at: 0.115, y: 0.4, size: 5 },
    mouth: { length: 14, drop: 3 },
    ...options,
  });
}

// Thick behind the head and thinner and thinner towards the tail.
const snake = (t: number, head: number, widest: number) =>
  t < 0.12
    ? head + (widest - head) * Math.sqrt(t / 0.12)
    : 1.5 + (widest - 1.5) * (1 - ((t - 0.12) / 0.88) ** 1.6);

// Snake-shaped fish. The body is a ribbon along a wavy line.
function eel(o: {
  points: Point[];
  width: (t: number) => number;
  colors: Coat;
  fin: string;
  finEdge?: string;
  finHeight: number;
  finFrom: number;
  marks?: (body: ReturnType<typeof ribbon>) => string;
  front?: string;
  eye: [x: number, y: number, size: number, iris?: string];
}) {
  const body = ribbon(o.points, o.width);
  const grown = (extra: number) =>
    ribbon(o.points, (t) => {
      const rise = Math.min(1, Math.max(0, (t - o.finFrom) * 9), (1 - t) * 9);
      return t < o.finFrom ? 0 : o.width(t) + rise * extra;
    }).path;
  const back = body.samples.map(([x, y], i): Point => {
    const [sx, sy] = body.side(-1)[i];
    return [x * 0.25 + sx * 0.75, y * 0.25 + sy * 0.75];
  });
  const under = body.samples.map(([x, y], i): Point => {
    const [sx, sy] = body.side(1)[i];
    return [x * 0.25 + sx * 0.75, y * 0.25 + sy * 0.75];
  });
  return [
    o.finEdge ? shape(grown(o.finHeight * 2 + 3), o.finEdge) : "",
    shape(grown(o.finHeight * 2), o.fin),
    `<clipPath id="b"><path d="${body.path}"/></clipPath>`,
    shape(body.path, o.colors[1]),
    `<g clip-path="url(#b)">`,
    line(curve(back), o.colors[0], 7),
    line(curve(under), o.colors[2], 7),
    o.marks?.(body) ?? "",
    "</g>",
    o.front ?? "",
    eye(...o.eye),
  ].join("");
}

const drawings: Record<SpeciesId, () => string> = {
  "dicentrarchus-labrax": () =>
    bass({
      colors: ["#6d8799", "#b9c9d2", "#f0f5f7"],
      fins: "#8ea5b3",
      marks: (f) =>
        f.stripe(0.42, "#5d7686", 1.6, 0.24, 1, opacity(0.6)) +
        gill(f, 0.24) +
        circle(f.x(0.245), f.y(0.245, 0.34), 3, "#40586a"),
    }),
  "sparus-aurata": () =>
    bream({
      height: 62,
      snout: 0.88,
      colors: ["#7c93a4", "#c8d5dd", "#f3f7f8"],
      fins: "#93a7b5",
      marks: (f) =>
        [0.26, 0.4, 0.54]
          .map((s) => f.stripe(s, "#8aa0ae", 1.2, 0.32, 1, opacity(0.5)))
          .join("") +
        shape(
          `M${f.x(0.06)} ${f.y(0.12, 0.2)}Q${f.x(0.12)} ${f.y(0.12, 0.02)} ${f.x(0.2)} ${f.y(0.2, 0.02)}L${f.x(0.2)} ${f.y(0.2, 0.14)}Q${f.x(0.12)} ${f.y(0.12, 0.2)} ${f.x(0.08)} ${f.y(0.12, 0.36)}Z`,
          "#f4b93e",
        ) +
        gill(f, 0.28) +
        shape(
          `M${f.x(0.27)} ${f.y(0.28, 0.2)}q9 -2 8 9q-1 8 -7 9q-3 -9 -1 -18z`,
          "#465b6b",
        ) +
        circle(f.x(0.275), f.y(0.28, 0.6), 3.4, "#e58a63"),
    }),
  "diplodus-sargus": () =>
    bream({
      height: 64,
      colors: ["#8c9aa0", "#d5dcdb", "#f5f7f4"],
      fins: "#66757d",
      marks: (f) =>
        f.bars(every(0.3, 0.76, 7), 3.6, "#4c5a62", {
          to: 0.74,
          extra: opacity(0.75),
        }) +
        f.bars([0.9], 11, "#33424c", { to: 0.66, bend: 0 }) +
        gill(f, 0.26),
    }),
  "diplodus-vulgaris": () =>
    bream({
      height: 59,
      colors: ["#8b9a94", "#cfd8cf", "#f3f6ef"],
      fins: "#5f7078",
      marks: (f) =>
        every(0.24, 0.7, 6)
          .map((s) => f.stripe(s, "#d9b255", 1.4, 0.34, 0.86, opacity(0.75)))
          .join("") +
        f.bars([0.285], 11, "#2c3b45", { to: 0.5 }) +
        f.bars([0.89], 13, "#2c3b45", { bend: 0 }) +
        gill(f, 0.24, ink, 0.2),
    }),
  "diplodus-annularis": () =>
    bream({
      length: 114,
      height: 58,
      colors: ["#a3a273", "#d9dab4", "#f7f7e6"],
      fins: "#b0b184",
      pelvic: { at: 0.38, length: 20, color: "#f0c13f" },
      anal: [{ from: 0.62, to: 0.87, height: 10, color: "#ecc65a" }],
      marks: (f) =>
        f.bars(every(0.34, 0.7, 5), 4, "#8f9064", {
          to: 0.55,
          extra: opacity(0.4),
        }) +
        f.bars([0.92], 9, "#2c3b45", { bend: 0 }) +
        gill(f, 0.26),
    }),
  "diplodus-puntazzo": () =>
    bream({
      height: 57,
      snout: 0.12,
      tip: 8,
      colors: ["#8d9ba2", "#d2dadb", "#f4f7f6"],
      fins: "#5c6c76",
      mouth: { length: 9, drop: 1 },
      eye: { at: 0.19, y: 0.3, size: 5.6 },
      marks: (f) =>
        f.bars(every(0.3, 0.74, 5), 6, "#4b5963", {
          to: 0.8,
          extra: opacity(0.8),
        }) +
        f.bars(every(0.355, 0.685, 4), 2.4, "#4b5963", {
          to: 0.66,
          extra: opacity(0.6),
        }) +
        f.bars([0.91], 11, "#2f3d47", { bend: 0 }) +
        gill(f, 0.27),
    }),
  "oblada-melanurus": () =>
    bream({
      length: 126,
      height: 46,
      snout: 0.6,
      tip: 2,
      colors: ["#6b87a0", "#bccdd9", "#eff5f8"],
      fins: "#8299aa",
      eye: { at: 0.14, y: 0.4, size: 7 },
      marks: (f) =>
        every(0.24, 0.6, 5)
          .map((s) => f.stripe(s, "#5f7c94", 1.2, 0.3, 0.88, opacity(0.5)))
          .join("") +
        f.bars([0.93], 21, "#f5f8f9", { bend: 0, to: 0.85 }) +
        f.bars([0.93], 11, "#2a3946", { bend: 0, to: 0.75 }) +
        gill(f, 0.27),
    }),
  "lithognathus-mormyrus": () =>
    bream({
      length: 130,
      height: 46,
      snout: 0.02,
      tip: 9,
      deepest: 0.4,
      colors: ["#93a0a4", "#d6dddb", "#f6f8f5"],
      fins: "#a3b0b3",
      mouth: { length: 12, drop: 1 },
      eye: { at: 0.21, y: 0.24, size: 5 },
      marks: (f) =>
        f.bars(every(0.3, 0.92, 12), 2.6, "#5b6a70", {
          to: 0.72,
          bend: 1,
          extra: opacity(0.75),
        }) + gill(f, 0.29),
    }),
  "sarpa-salpa": () =>
    bream({
      length: 126,
      height: 48,
      snout: 0.85,
      tip: 1,
      colors: ["#7d9594", "#c9d6d2", "#eff4ef"],
      fins: "#93a7a4",
      eye: { at: 0.12, y: 0.4, size: 5.6, iris: "#f7d052" },
      mouth: { length: 6, drop: 2 },
      marks: (f) =>
        every(0.14, 0.84, 8)
          .map((s, i) => f.stripe(s, "#e7a92f", 2.2, 0.24, i % 2 ? 0.98 : 0.72))
          .join("") + gill(f, 0.24),
    }),
  "boops-boops": () =>
    bream({
      length: 136,
      height: 32,
      snout: 0.6,
      tip: 0,
      stalk: 8,
      colors: ["#6f9a8e", "#c5d7cf", "#f2f7f3"],
      fins: "#a6b9ae",
      dorsal: [{ from: 0.32, to: 0.84, height: 11, spines: 11 }],
      pelvic: { at: 0.36, length: 13 },
      pectoral: { at: 0.27, length: 18, y: 0.66 },
      tail: { kind: "fork", span: 20, length: 28 },
      eye: { at: 0.105, y: 0.42, size: 6.4, iris: "#fbe7a6" },
      mouth: { length: 6, drop: 2 },
      marks: (f) =>
        [0.38, 0.52, 0.66]
          .map((s) => f.stripe(s, "#dfae3c", 1.8, 0.22, 0.98))
          .join("") + gill(f, 0.23),
    }),
  "spondyliosoma-cantharus": () =>
    bream({
      height: 68,
      deepest: 0.4,
      snout: 0.55,
      colors: ["#56697b", "#93a5b3", "#ced9df"],
      fins: "#4c6072",
      dorsal: [{ from: 0.3, to: 0.89, height: 14, spines: 11 }],
      marks: (f) =>
        every(0.18, 0.82, 9)
          .map((s) => f.stripe(s, "#d5dfe5", 1.4, 0.3, 0.92, opacity(0.65)))
          .join("") +
        f.bars(every(0.36, 0.8, 5), 8, "#4a5d70", { extra: opacity(0.35) }) +
        gill(f, 0.27),
    }),
  "dentex-dentex": () =>
    bream({
      length: 128,
      height: 58,
      snout: 0.92,
      deepest: 0.3,
      tip: 9,
      colors: ["#7e8fb8", "#cfc3d3", "#f3eef2"],
      fins: "#c98f9c",
      mouth: { length: 19, drop: 1 },
      eye: { at: 0.17, y: 0.3, size: 5.2 },
      marks: (f) =>
        f.spots(22, 1.5, "#4f74b4", { to: 0.5, start: 0.3 }) + gill(f, 0.28),
      front: (f) =>
        shape(`M${f.x(0.03)} ${f.axis + 9}l2.4 4.4l2.4 -4.2z`, "#ffffff"),
    }),
  "pagellus-erythrinus": () =>
    bream({
      length: 122,
      height: 51,
      snout: 0.42,
      tip: 6,
      colors: ["#e07a72", "#f3b0a4", "#fbe5de"],
      fins: "#e58f84",
      eye: { at: 0.17, y: 0.34, size: 6 },
      marks: (f) =>
        f.spots(20, 1.3, "#4b83c4", { to: 0.42, start: 0.28 }) +
        gill(f, 0.27, "#b8403a", 0.5),
    }),
  "pagrus-pagrus": () =>
    bream({
      length: 122,
      height: 62,
      snout: 0.88,
      tip: 7,
      colors: ["#cf6f78", "#eab3b1", "#f9e9e6"],
      fins: "#d98b8d",
      eye: { at: 0.17, y: 0.34, size: 6 },
      marks: (f) =>
        every(0.24, 0.6, 4)
          .map((s) => f.stripe(s, "#f7dcd8", 1.8, 0.32, 0.95, opacity(0.8)))
          .join("") + gill(f, 0.28, "#a83f4a", 0.45),
      front: (f) =>
        circle(f.end + 31, f.axis - 23, 3, "#ffffff") +
        circle(f.end + 31, f.axis + 23, 3, "#ffffff"),
    }),
  "mullus-surmuletus": () =>
    bass({
      length: 134,
      height: 41,
      deepest: 0.31,
      belly: 0.4,
      snout: 0.6,
      tip: 9,
      stalk: 11,
      colors: ["#d2543f", "#ee8a68", "#fbd9c4"],
      fins: "#f0a25c",
      dorsal: [
        {
          from: 0.32,
          to: 0.48,
          height: 17,
          spines: 7,
          shape: "high",
          color: "#e87e50",
        },
        { from: 0.6, to: 0.76, height: 11, shape: "high", color: "#f0a25c" },
      ],
      eye: { at: 0.17, y: 0.24, size: 5 },
      mouth: { length: 8, drop: 2 },
      marks: (f) =>
        [0.34, 0.5, 0.64]
          .map((s) => f.stripe(s, "#f8c64d", 2.4, 0.26, 0.98))
          .join("") + gill(f, 0.26, "#9c2f22", 0.45),
      behind: (f) =>
        barbel(
          [
            [f.x(0.07), f.axis + 13],
            [f.x(0.1), f.axis + 24],
            [f.x(0.2), f.axis + 29],
          ],
          "#f3cda6",
          2.8,
        ) +
        barbel(
          [
            [f.x(0.09), f.axis + 13],
            [f.x(0.14), f.axis + 21],
            [f.x(0.24), f.axis + 24],
          ],
          "#f8dcbd",
          2.8,
        ),
    }),
  "mugil-cephalus": () =>
    bass({
      length: 142,
      height: 36,
      snout: 0.8,
      tip: 0,
      stalk: 14,
      colors: ["#647d8c", "#b5c5cc", "#eef3f4"],
      fins: "#8499a5",
      dorsal: [
        { from: 0.4, to: 0.5, height: 12, spines: 4, shape: "high" },
        { from: 0.66, to: 0.78, height: 12, shape: "high" },
      ],
      anal: [{ from: 0.67, to: 0.79, height: 11, shape: "high" }],
      pelvic: { at: 0.36, length: 14 },
      pectoral: { at: 0.24, length: 19, y: 0.4 },
      mouth: { length: 7, drop: 2 },
      eye: { at: 0.1, y: 0.42, size: 5, iris: "#f4e6b0" },
      marks: (f) =>
        every(0.2, 0.62, 6)
          .map((s) => f.stripe(s, "#5b7482", 1.7, 0.24, 0.98, opacity(0.65)))
          .join("") + gill(f, 0.22),
    }),
  "serranus-cabrilla": () =>
    bass({
      length: 132,
      height: 40,
      colors: ["#a66a45", "#dba671", "#f8e6c9"],
      fins: "#dcae6c",
      dorsal: [{ from: 0.32, to: 0.82, height: 13, spines: 10 }],
      anal: [{ from: 0.62, to: 0.8, height: 11, shape: "even" }],
      marks: (f) =>
        f.bars(every(0.34, 0.92, 7), 7, "#8b5030", {
          to: 0.8,
          extra: opacity(0.7),
        }) +
        f.stripe(0.5, "#fbeed2", 3, 0.24, 1) +
        gill(f, 0.25, "#6d3a20", 0.4),
    }),
  "serranus-scriba": () =>
    bass({
      length: 126,
      height: 45,
      colors: ["#8a6f86", "#cfb6bd", "#f3e8e6"],
      fins: "#e0bb74",
      tail: { kind: "flat", span: 16, length: 26, color: "#f2c84b" },
      dorsal: [
        { from: 0.32, to: 0.85, height: 13, spines: 10, color: "#d79c86" },
      ],
      anal: [{ from: 0.62, to: 0.82, height: 11, shape: "even" }],
      marks: (f) =>
        f.bars(every(0.36, 0.9, 5), 9, "#5f3f50", {
          to: 0.84,
          extra: opacity(0.75),
        }) +
        circle(f.x(0.5), f.y(0.5, 0.82), 11, "#6ea0dd") +
        f.stripe(0.62, "#e0703f", 1.4, 0.02, 0.24) +
        f.stripe(0.44, "#e0703f", 1.4, 0.02, 0.22) +
        gill(f, 0.26, "#4f2f3d", 0.4),
    }),
  "epinephelus-marginatus": () =>
    bream({
      length: 136,
      height: 58,
      belly: 0.5,
      snout: 0.6,
      deepest: 0.38,
      tip: 4,
      stalk: 18,
      colors: ["#6b4a38", "#93694c", "#c9a276"],
      fins: "#7a5640",
      tail: { kind: "round", span: 19, length: 27 },
      dorsal: [
        { from: 0.28, to: 0.86, height: 13, spines: 11, color: "#a9713f" },
      ],
      anal: [{ from: 0.64, to: 0.84, height: 13, shape: "round" }],
      pectoral: { at: 0.29, length: 26, y: 0.66, color: "#a97c56" },
      mouth: { length: 26, drop: 9 },
      eye: { at: 0.16, y: 0.27, size: 5.2 },
      marks: (f) =>
        f.spots(17, 4.2, "#d9b98b", {
          from: 0.08,
          to: 0.72,
          start: 0.2,
          seed: 4,
          extra: opacity(0.6),
        }) + gill(f, 0.29, "#3d2719", 0.5),
    }),
  "scorpaena-scrofa": () =>
    bream({
      length: 124,
      height: 55,
      deepest: 0.32,
      belly: 0.44,
      snout: 0.62,
      tip: 7,
      stalk: 13,
      colors: ["#b8402e", "#de6d4c", "#f7c6a5"],
      fins: "#e58560",
      tail: { kind: "round", span: 18, length: 27, color: "#e9926a" },
      dorsal: [
        {
          from: 0.26,
          to: 0.66,
          height: 21,
          spines: 9,
          shape: "even",
          lean: 0.5,
          color: "#cf5539",
        },
        { from: 0.68, to: 0.86, height: 15, shape: "round" },
      ],
      anal: [{ from: 0.62, to: 0.8, height: 14, shape: "round" }],
      pectoral: { at: 0.31, length: 36, y: 0.66, color: "#f0a279" },
      mouth: { length: 24, drop: 6 },
      eye: { at: 0.19, y: 0.17, size: 6, iris: "#ffe1a8" },
      marks: (f) =>
        f.bars([0.4, 0.6, 0.8], 9, "#9c2f21", {
          to: 0.62,
          extra: opacity(0.55),
        }) + f.spots(14, 2.2, "#8f2a1e", { start: 0.1, extra: opacity(0.45) }),
      behind: (f) =>
        [0.06, 0.12, 0.19]
          .map((t) =>
            barbel(
              [
                [f.x(t), f.bottom(t) - 3],
                [f.x(t) - 2, f.bottom(t) + 6],
              ],
              "#e58560",
              3.4,
            ),
          )
          .join("") +
        barbel(
          [
            [f.x(0.19), f.top(0.19) + 4],
            [f.x(0.17), f.top(0.19) - 8],
          ],
          "#cf5539",
          3.4,
        ),
    }),
  "scorpaena-porcus": () =>
    bream({
      length: 114,
      height: 52,
      deepest: 0.32,
      belly: 0.46,
      snout: 0.66,
      tip: 6,
      stalk: 13,
      colors: ["#5d4437", "#8a6a55", "#d3b597"],
      fins: "#8f6f58",
      tail: { kind: "round", span: 17, length: 25, color: "#a98668" },
      dorsal: [
        {
          from: 0.26,
          to: 0.66,
          height: 17,
          spines: 9,
          lean: 0.5,
          color: "#6b4f3f",
        },
        { from: 0.68, to: 0.86, height: 14, shape: "round" },
      ],
      anal: [{ from: 0.62, to: 0.8, height: 13, shape: "round" }],
      pectoral: { at: 0.31, length: 32, y: 0.66, color: "#b18e70" },
      mouth: { length: 21, drop: 5 },
      eye: { at: 0.19, y: 0.18, size: 6, iris: "#f3d9a2" },
      marks: (f) =>
        f.bars([0.42, 0.62, 0.82], 8, "#46322a", {
          to: 0.66,
          extra: opacity(0.6),
        }) +
        f.spots(18, 1.9, "#3d2b24", {
          start: 0.08,
          seed: 3,
          extra: opacity(0.5),
        }),
      behind: (f) =>
        barbel(
          [
            [f.x(0.19), f.top(0.19) + 4],
            [f.x(0.21), f.top(0.19) - 11],
          ],
          "#6b4f3f",
          4,
        ),
    }),
  "coris-julis": () =>
    drawFish({
      length: 150,
      height: 27,
      deepest: 0.4,
      snout: 0.12,
      stalk: 13,
      colors: ["#2f8f7c", "#f7f1df", "#d8eef0"],
      backTo: 0.36,
      bellyFrom: 0.78,
      fins: "#f0a24c",
      tail: { kind: "round", span: 11, length: 20, color: "#4fae9d" },
      dorsal: [
        {
          from: 0.25,
          to: 0.42,
          height: 13,
          spines: 6,
          shape: "high",
          color: "#ef6f45",
        },
        { from: 0.4, to: 0.93, height: 7, shape: "even" },
      ],
      anal: [{ from: 0.52, to: 0.92, height: 7, shape: "even" }],
      pelvic: { at: 0.3, length: 10 },
      pectoral: { at: 0.25, length: 15, y: 0.55 },
      eye: { at: 0.1, y: 0.36, size: 3.8, iris: "#ffd37a" },
      mouth: { length: 9, drop: 1 },
      marks: (f) => {
        const zigzag = every(0.24, 0.96, 19).map((t, i): Point => [
          f.x(t),
          f.y(t, i % 2 ? 0.42 : 0.6),
        ]);
        return (
          line(`M${zigzag.map((p) => p.join(" ")).join("L")}`, "#f0813c", 4.6) +
          f.band(0.62, 0.78, "#233d5c", 0.26, 0.5)
        );
      },
    }),
  "trachinus-draco": () =>
    drawFish({
      length: 152,
      height: 29,
      deepest: 0.26,
      belly: 0.62,
      snout: 0.6,
      tip: -5,
      stalk: 11,
      colors: ["#a08347", "#d9bf7e", "#f7efd8"],
      fins: "#dcc687",
      tail: { kind: "flat", span: 13, length: 22 },
      dorsal: [
        {
          from: 0.2,
          to: 0.29,
          height: 13,
          spines: 5,
          shape: "high",
          color: "#22303b",
        },
        { from: 0.33, to: 0.94, height: 8 },
      ],
      anal: [{ from: 0.32, to: 0.94, height: 8 }],
      pelvic: { at: 0.17, length: 11 },
      pectoral: { at: 0.23, length: 19, y: 0.6 },
      eye: { at: 0.07, y: 0.14, size: 4.2, iris: "#c8e4b4" },
      mouth: { length: 15, drop: 11 },
      marks: (f) =>
        every(0.26, 0.96, 15)
          .map((t) =>
            line(
              `M${f.x(t)} ${f.y(t, 0.12)}L${f.x(t) - 11} ${f.y(t, 0.86)}`,
              "#7c5f2c",
              1.7,
              opacity(0.6),
            ),
          )
          .join("") + f.stripe(0.4, "#6b98c4", 1.4, 0.24, 0.96, opacity(0.8)),
    }),
  "conger-conger": () =>
    eel({
      points: [
        [12, 50],
        [40, 46],
        [72, 58],
        [108, 70],
        [142, 58],
        [168, 48],
        [190, 62],
      ],
      width: (t) => snake(t, 9, 22),
      colors: ["#5b6c7b", "#8596a4", "#d9e0e4"],
      fin: "#76889a",
      finEdge: "#2f3f4d",
      finHeight: 6,
      finFrom: 0.2,
      eye: [24, 44, 4.2],
      front:
        line("M12 52Q22 54 31 52", ink, 1.8, opacity(0.55)) +
        shape("M46 52C56 46 66 50 68 58C60 62 50 60 46 52Z", "#4d5f6e"),
    }),
  "muraena-helena": () =>
    eel({
      points: [
        [14, 40],
        [38, 40],
        [64, 56],
        [98, 76],
        [134, 66],
        [160, 44],
        [188, 52],
      ],
      width: (t) => snake(t, 11, 27),
      colors: ["#4a3328", "#6a4a35", "#8d6a48"],
      fin: "#59402f",
      finHeight: 5,
      finFrom: 0.12,
      eye: [26, 34, 3.4, "#fff3c4"],
      marks: (body) =>
        body.samples
          .filter((_, i) => i > 3 && i % 2 === 0)
          .map(([x, y], i) =>
            [
              circle(x, y - 6 + (i % 3) * 5, 3.4 - (i % 2), "#f0c957"),
              circle(x + 4, y + 7 - (i % 4) * 3, 2, "#f0c957"),
            ].join(""),
          )
          .join(""),
      front:
        shape("M9 42Q22 41 36 46Q22 50 10 46Z", "#c4574a") +
        shape("M14 42l1.7 3.6l1.8 -3.6zM22 42.2l1.7 3.4l1.8 -3z", "#ffffff"),
    }),
  "solea-solea": () => {
    const rim =
      "M14 62C18 40 52 22 96 22C134 22 160 38 172 54L172 66C160 84 134 98 96 98C52 98 18 84 14 62Z";
    const body =
      "M18 62C24 44 54 31 96 31C132 31 156 44 170 56L170 64C156 77 132 89 96 89C54 89 24 80 18 62Z";
    return [
      shape(
        "M164 54C172 54 178 46 188 46C194 52 194 68 188 74C178 74 172 66 164 66Z",
        "#a27d55",
      ),
      shape(rim, "#a27d55"),
      `<clipPath id="r"><path d="${rim}"/></clipPath><g clip-path="url(#r)" stroke="#7f5d3b" stroke-width="1.4" opacity=".55">${every(
        30,
        158,
        22,
      )
        .map(
          (x) =>
            `<path d="M${x.toFixed(1)} 20l6 32M${x.toFixed(1)} 100l6 -32"/>`,
        )
        .join("")}</g>`,
      `<clipPath id="b"><path d="${body}"/></clipPath>`,
      shape(body, "#c39c6d"),
      `<g clip-path="url(#b)">`,
      line("M40 58C80 56 130 60 172 60", "#8a6642", 1.8, opacity(0.7)),
      [
        [62, 44, 6],
        [92, 74, 8],
        [104, 42, 7],
        [132, 70, 6],
        [138, 46, 5],
        [66, 76, 5],
        [150, 60, 4],
        [84, 52, 4],
      ]
        .map(([x, y, r]) => circle(x, y, r, "#90693f"))
        .join("")
        .replace(/^/, `<g opacity=".55">`) + "</g>",
      [
        [76, 60, 2.4],
        [118, 80, 2.4],
        [120, 54, 2.2],
        [52, 62, 2.2],
      ]
        .map(([x, y, r]) => circle(x, y, r, "#f1dcb4"))
        .join(""),
      "</g>",
      line("M20 68Q28 72 34 67", "#5f4327", 2),
      shape("M56 64C66 58 78 62 78 68C70 72 60 72 56 64Z", "#8a6642"),
      eye(35, 48, 4.6, "#f6e7bd"),
      eye(43, 58, 4.6, "#f6e7bd"),
    ].join("");
  },
  "sphyraena-sphyraena": () =>
    drawFish({
      length: 158,
      height: 25,
      deepest: 0.45,
      snout: 0,
      tip: 1,
      stalk: 9,
      colors: ["#55748a", "#b7c8d2", "#f0f5f7"],
      fins: "#7f97a6",
      tail: { kind: "fork", span: 19, length: 26 },
      dorsal: [
        { from: 0.42, to: 0.5, height: 12, spines: 4, shape: "high" },
        { from: 0.71, to: 0.8, height: 11, shape: "high" },
      ],
      anal: [{ from: 0.71, to: 0.8, height: 11, shape: "high" }],
      pelvic: { at: 0.4, length: 11 },
      pectoral: { at: 0.32, length: 14 },
      eye: { at: 0.19, y: 0.34, size: 4 },
      marks: (f) =>
        f.bars(every(0.3, 0.95, 15), 3, "#3e5a6e", {
          to: 0.56,
          bend: -1,
          extra: opacity(0.7),
        }) + gill(f, 0.28),
      front: (f) =>
        line(
          `M${f.x(0)} ${f.axis + 2}L${f.x(0.17)} ${f.axis + 4.5}`,
          ink,
          1.7,
          opacity(0.6),
        ) +
        shape(
          `M${f.x(-0.022)} ${f.axis + 2}L${f.x(0.06)} ${f.axis + 3}L${f.x(0.06)} ${f.axis + 7}Z`,
          "#b7c8d2",
        ),
    }),
  "belone-belone": () =>
    drawFish({
      length: 130,
      height: 17,
      deepest: 0.5,
      snout: 0.1,
      stalk: 7,
      dx: 14,
      colors: ["#2f8c83", "#a9d3cc", "#f2f8f6"],
      backTo: 0.42,
      fins: "#5ea79d",
      tail: { kind: "fork", span: 15, length: 22 },
      dorsal: [{ from: 0.76, to: 0.95, height: 9, shape: "high" }],
      anal: [{ from: 0.74, to: 0.95, height: 10, shape: "high" }],
      pelvic: { at: 0.6, length: 9 },
      pectoral: { at: 0.2, length: 13, y: 0.45 },
      eye: { at: 0.075, y: 0.42, size: 3.8, iris: "#fdf0bd" },
      marks: (f) => gill(f, 0.17),
      behind: (f) =>
        shape(
          `M${f.x(0.08)} ${f.axis - 4}L${f.x(-0.23)} ${f.axis - 1.6}L${f.x(-0.23)} ${f.axis - 0.4}L${f.x(0.08)} ${f.axis + 1}Z`,
          "#2f8c83",
        ) +
        shape(
          `M${f.x(0.08)} ${f.axis + 0.6}L${f.x(-0.26)} ${f.axis + 1.2}L${f.x(-0.26)} ${f.axis + 2.4}L${f.x(0.08)} ${f.axis + 5}Z`,
          "#7fbdb4",
        ),
    }),
  "pomatomus-saltatrix": () =>
    bass({
      length: 138,
      height: 43,
      snout: 0.5,
      tip: 3,
      colors: ["#4b8a94", "#b1cfd2", "#f0f6f6"],
      fins: "#7ba3a8",
      tail: { kind: "fork", span: 24, length: 30 },
      dorsal: [
        { from: 0.34, to: 0.48, height: 9, spines: 7 },
        { from: 0.5, to: 0.86, height: 14, shape: "high" },
      ],
      anal: [{ from: 0.54, to: 0.86, height: 13, shape: "high" }],
      mouth: { length: 18, drop: 2 },
      marks: (f) =>
        gill(f, 0.25) +
        circle(f.x(0.27), f.y(0.27, 0.56), 4, "#33545f") +
        f.stripe(0.42, "#457882", 1.4, 0.26, 1, opacity(0.5)),
    }),
  "trachurus-trachurus": () =>
    bass({
      length: 136,
      height: 35,
      stalk: 5,
      snout: 0.4,
      colors: ["#5a8a83", "#b9d0cb", "#f2f7f5"],
      fins: "#93aeaa",
      tail: { kind: "fork", span: 22, length: 29 },
      dorsal: [
        { from: 0.33, to: 0.46, height: 15, spines: 6, shape: "round" },
        { from: 0.48, to: 0.9, height: 12, shape: "high" },
      ],
      anal: [{ from: 0.54, to: 0.9, height: 11, shape: "high" }],
      pectoral: { at: 0.26, length: 28, y: 0.54 },
      eye: { at: 0.12, y: 0.4, size: 6.4 },
      mouth: { length: 12, drop: 4 },
      marks: (f) => {
        const scutes = curve([
          [f.x(0.24), f.y(0.24, 0.3)],
          [f.x(0.42), f.y(0.42, 0.34)],
          [f.x(0.56), f.y(0.56, 0.52)],
          [f.x(0.8), f.axis],
          [f.x(1), f.axis],
        ]);
        return (
          line(scutes, "#55807a", 4.4) +
          `<path fill="none" stroke="#e3eeeb" stroke-width="3" stroke-dasharray="1.4 2.6" d="${scutes}"/>` +
          gill(f, 0.24) +
          circle(f.x(0.245), f.y(0.245, 0.3), 3.2, "#2b4643")
        );
      },
    }),
  "scomber-scombrus": () =>
    tunny({
      colors: ["#2f8a94", "#c7dde0", "#f4f9f9"],
      backTo: 0.44,
      fins: "#5f9aa2",
      tail: { kind: "fork", span: 22, length: 26 },
      marks: (f) =>
        every(0.2, 0.96, 17)
          .map((t) =>
            line(`M${f.x(t)} ${f.y(t, -0.04)}q-4 5 0 9t-1 9`, "#143f4c", 2.2),
          )
          .join("") + gill(f, 0.23),
      behind: (f) => finlets(f, "#5f9aa2", 0.76, 5),
    }),
  "scomber-colias": () =>
    tunny({
      colors: ["#4b8f8c", "#cbdcd8", "#f0f5f2"],
      backTo: 0.42,
      fins: "#7fa9a4",
      tail: { kind: "fork", span: 22, length: 26 },
      eye: { at: 0.125, y: 0.42, size: 6.4 },
      marks: (f) =>
        every(0.2, 0.96, 20)
          .map((t, i) =>
            line(
              `M${f.x(t)} ${f.y(t, 0)}q${i % 2 ? 3 : -3} 4 0 8t-1 5`,
              "#23545a",
              1.5,
            ),
          )
          .join("") +
        f.spots(26, 1.5, "#7f9da0", {
          from: 0.54,
          to: 0.86,
          start: 0.26,
          end: 0.92,
        }) +
        gill(f, 0.24),
      behind: (f) => finlets(f, "#7fa9a4", 0.76, 5),
    }),
  "sarda-sarda": () =>
    tunny({
      length: 138,
      height: 41,
      colors: ["#3f6c96", "#b5cbdc", "#f1f6f9"],
      backTo: 0.4,
      fins: "#5c80a0",
      dorsal: [
        { from: 0.27, to: 0.58, height: 12, spines: 11, shape: "high" },
        { from: 0.6, to: 0.7, height: 11, shape: "high" },
      ],
      mouth: { length: 19, drop: 5 },
      marks: (f) =>
        every(0.34, 0.98, 8)
          .map((t) =>
            line(
              `M${f.x(t)} ${f.y(t, 0.02)}L${f.x(t) - 24} ${f.y(Math.max(0.1, t - 0.17), 0.46)}`,
              "#22456a",
              2.4,
            ),
          )
          .join("") + gill(f, 0.25),
      behind: (f) => finlets(f, "#5c80a0", 0.75, 6),
    }),
  "euthynnus-alletteratus": () =>
    tunny({
      length: 134,
      height: 46,
      colors: ["#36598a", "#b4c6d9", "#f2f6fa"],
      backTo: 0.4,
      fins: "#4c6e98",
      tail: { kind: "moon", span: 28, length: 27 },
      dorsal: [
        { from: 0.29, to: 0.54, height: 17, spines: 9, shape: "high" },
        { from: 0.6, to: 0.68, height: 8, shape: "high" },
      ],
      marks: (f) =>
        every(0.56, 0.98, 8)
          .map((t) =>
            line(`M${f.x(t)} ${f.y(t, 0)}q-9 3 -7 8t-7 6`, "#17305a", 2.1),
          )
          .join("") +
        [
          [0.33, 0.7],
          [0.37, 0.76],
          [0.35, 0.83],
          [0.4, 0.68],
        ]
          .map(([t, s]) => circle(f.x(t), f.y(t, s), 2.2, "#2c4469"))
          .join("") +
        gill(f, 0.26),
      behind: (f) => finlets(f, "#4c6e98", 0.73, 6),
    }),
  "seriola-dumerili": () =>
    bass({
      length: 142,
      height: 46,
      snout: 0.5,
      tip: 3,
      stalk: 8,
      colors: ["#6f8b98", "#c3d2d4", "#f2f6f4"],
      fins: "#a59a6d",
      tail: { kind: "fork", span: 26, length: 32, color: "#8d8a68" },
      dorsal: [
        { from: 0.32, to: 0.42, height: 7, spines: 6 },
        { from: 0.44, to: 0.9, height: 16, shape: "high" },
      ],
      anal: [{ from: 0.58, to: 0.9, height: 13, shape: "high" }],
      marks: (f) =>
        f.band(0.42, 0.53, "#e8ae3e", 0.17, 1) +
        shape(
          `M${f.x(0.09)} ${f.y(0.1, 0.62)}L${f.x(0.24)} ${f.y(0.24, 0)}L${f.x(0.29)} ${f.y(0.29, 0)}L${f.x(0.14)} ${f.y(0.14, 0.62)}Z`,
          "#5b5a44",
          opacity(0.7),
        ) +
        gill(f, 0.27),
    }),
  "lichia-amia": () =>
    bass({
      length: 138,
      height: 48,
      snout: 0.35,
      tip: 3,
      stalk: 8,
      colors: ["#6b9188", "#c8d8d2", "#f4f8f5"],
      fins: "#5a776f",
      tail: { kind: "fork", span: 26, length: 32 },
      dorsal: [
        { from: 0.32, to: 0.42, height: 6, spines: 6, color: "#93aca4" },
        { from: 0.48, to: 0.9, height: 20, shape: "high" },
      ],
      anal: [{ from: 0.52, to: 0.9, height: 19, shape: "high" }],
      mouth: { length: 18, drop: 5 },
      marks: (f) =>
        line(
          curve([
            [f.x(0.22), f.y(0.22, 0.3)],
            [f.x(0.34), f.y(0.34, 0.26)],
            [f.x(0.5), f.y(0.5, 0.58)],
            [f.x(0.66), f.y(0.66, 0.44)],
            [f.x(1), f.axis],
          ]),
          "#3f5d56",
          2,
        ) + gill(f, 0.25),
    }),
  "coryphaena-hippurus": () =>
    drawFish({
      length: 144,
      height: 44,
      deepest: 0.17,
      belly: 0.46,
      snout: 1,
      tip: 6,
      stalk: 6,
      colors: ["#2b8f9c", "#7cc79a", "#fbd95b"],
      backTo: 0.3,
      bellyFrom: 0.58,
      fins: "#f0c04a",
      tail: { kind: "moon", span: 29, length: 34, color: "#efbf3f" },
      dorsal: [
        { from: 0.1, to: 0.95, height: 15, shape: "even", color: "#2f74b5" },
      ],
      anal: [{ from: 0.5, to: 0.95, height: 8, color: "#7fbf8e" }],
      pelvic: { at: 0.24, length: 21, color: "#2f74b5" },
      pectoral: { at: 0.2, length: 21, y: 0.6, color: "#fbe48c" },
      eye: { at: 0.085, y: 0.56, size: 4.6 },
      mouth: { length: 12, drop: 4 },
      marks: (f) =>
        f.spots(30, 1.6, "#1f6da3", { from: 0.2, to: 0.85, start: 0.22 }) +
        gill(f, 0.17, "#1c5b57", 0.35),
    }),
  "balistes-capriscus": () =>
    drawFish({
      length: 122,
      height: 68,
      deepest: 0.52,
      belly: 0.5,
      snout: 0.12,
      tip: 2,
      stalk: 15,
      colors: ["#6b7f7d", "#93a7a1", "#c4d1c8"],
      fins: "#7b918e",
      tail: { kind: "fork", span: 21, length: 30 },
      dorsal: [
        { from: 0.33, to: 0.5, height: 17, spines: 3, shape: "high" },
        { from: 0.6, to: 0.88, height: 18, shape: "high" },
      ],
      anal: [{ from: 0.62, to: 0.88, height: 18, shape: "high" }],
      pelvic: { at: 0.48, length: 10 },
      pectoral: { at: 0.34, length: 16, y: 0.52 },
      eye: { at: 0.27, y: 0.26, size: 5 },
      mouth: { length: 6, drop: 1 },
      marks: (f) =>
        f.bars([0.42, 0.6, 0.78], 13, "#5a6d6d", { extra: opacity(0.45) }) +
        f.spots(28, 1.5, "#7fc6da", { from: 0.1, to: 0.55, start: 0.3 }),
      front: (f) =>
        line(`M${f.x(0.3)} ${f.axis + 2}l0 9`, "#4b5e5e", 2, opacity(0.6)) +
        shape(`M${f.x(0)} ${f.axis - 1}l-4 2l0 3l4 1z`, "#eef2ec"),
    }),
  "argyrosomus-regius": () =>
    bass({
      length: 146,
      height: 43,
      snout: 0.35,
      tip: 4,
      belly: 0.46,
      stalk: 10,
      colors: ["#8b7f76", "#cfc8bf", "#f5f2ec"],
      fins: "#a39384",
      tail: { kind: "flat", span: 15, length: 25 },
      dorsal: [
        { from: 0.3, to: 0.49, height: 15, spines: 9, shape: "round" },
        { from: 0.51, to: 0.89, height: 10 },
      ],
      anal: [{ from: 0.68, to: 0.76, height: 11, shape: "high" }],
      marks: (f) =>
        f.stripe(0.4, "#a08a5e", 1.4, 0.24, 1) +
        every(0.27, 0.97, 18)
          .map((t) => circle(f.x(t), f.y(t, 0.4), 1.5, "#e9bd59"))
          .join("") +
        gill(f, 0.26),
      eye: { at: 0.14, y: 0.3, size: 5, iris: "#f7e3b0" },
    }),
  "octopus-vulgaris": () => {
    const arm = (points: Point[], width: number, color: string) =>
      shape(ribbon(points, (t) => width * (1 - t) ** 0.75 + 2).path, color);
    const suckers = (points: Point[], count: number) => {
      const { samples } = ribbon(points, () => 1);
      return every(0.2, 0.86, count)
        .map((t) => {
          const [x, y] = samples[Math.round(t * (samples.length - 1))];
          return circle(x, y + 1.5, 2.3 * (1.15 - t), "#fbd9c2");
        })
        .join("");
    };
    const frontArms: Point[][] = [
      [
        [84, 66],
        [62, 84],
        [36, 88],
        [18, 76],
        [22, 62],
        [33, 66],
      ],
      [
        [92, 72],
        [80, 96],
        [56, 108],
        [38, 106],
      ],
      [
        [110, 72],
        [124, 96],
        [148, 106],
        [164, 102],
      ],
      [
        [118, 66],
        [144, 82],
        [168, 82],
        [184, 68],
        [178, 55],
        [168, 61],
      ],
    ];
    return [
      arm(
        [
          [88, 66],
          [54, 72],
          [30, 54],
          [36, 38],
        ],
        13,
        "#a84d38",
      ),
      arm(
        [
          [114, 66],
          [148, 70],
          [170, 48],
          [160, 34],
        ],
        13,
        "#a84d38",
      ),
      arm(
        [
          [100, 72],
          [98, 96],
          [104, 112],
        ],
        13,
        "#a84d38",
      ),
      ...frontArms.map(
        (points) => arm(points, 15, "#cf6a4c") + suckers(points, 6),
      ),
      shape(
        "M100 8C124 8 134 26 130 42C127 53 126 60 124 70C116 80 86 80 78 70C76 60 75 53 72 42C68 26 78 8 100 8Z",
        "#dc7a59",
      ),
      shape(
        "M84 18C92 11 106 11 112 16C100 16 90 24 86 36C80 32 79 24 84 18Z",
        "#eb9a7b",
      ),
      circle(116, 28, 3, "#b9563c") +
        circle(108, 38, 2.2, "#b9563c") +
        circle(121, 40, 2.2, "#b9563c"),
      eye(87, 55, 6.4, "#ffe9c2"),
      eye(113, 55, 6.4, "#ffe9c2"),
    ].join("");
  },
  "sepia-officinalis": () => {
    const mantle =
      "M66 60C68 40 92 30 122 30C152 30 176 42 180 60C176 78 152 90 122 90C92 90 68 80 66 60Z";
    const arm = (points: Point[], width: number, color: string) =>
      shape(ribbon(points, (t) => width * (1 - t) ** 0.6 + 1.6).path, color);
    return [
      shape(
        "M66 60C64 34 92 22 122 22C158 22 186 38 189 60C186 82 158 98 122 98C92 98 64 86 66 60Z",
        "#d9c3a2",
      ),
      arm(
        [
          [56, 66],
          [34, 78],
          [14, 74],
        ],
        7,
        "#8f6a4f",
      ),
      arm(
        [
          [56, 54],
          [34, 44],
          [14, 46],
        ],
        7,
        "#8f6a4f",
      ),
      arm(
        [
          [54, 62],
          [30, 66],
          [8, 60],
        ],
        8,
        "#a67d5d",
      ),
      arm(
        [
          [54, 58],
          [30, 54],
          [10, 53],
        ],
        8,
        "#a67d5d",
      ),
      `<clipPath id="b"><path d="${mantle}"/></clipPath>`,
      shape(mantle, "#b48a66"),
      `<g clip-path="url(#b)" fill="none" stroke="#6d4a35" stroke-width="4.4" stroke-linecap="round" opacity=".8">`,
      "<path d='M84 28q-6 12 2 20M84 92q-6 -12 2 -20M102 24q-7 16 2 28M102 96q-7 -16 2 -28M121 22q-7 18 2 30M121 98q-7 -18 2 -30M140 24q-7 16 2 28M140 96q-7 -16 2 -28M158 30q-6 12 1 21M158 90q-6 -12 1 -21'/>".replaceAll(
        "'",
        '"',
      ),
      "</g>",
      shape(
        "M42 60C42 47 54 41 66 43C74 47 77 73 66 77C54 79 42 73 42 60Z",
        "#a67d5d",
      ),
      eye(56, 53, 5.4, "#fbeecb"),
      line("M50 66Q56 69 62 66", "#6d4a35", 1.8, opacity(0.7)),
    ].join("");
  },
  "loligo-vulgaris": () => {
    const arm = (points: Point[], width: number, color: string) =>
      shape(ribbon(points, (t) => width * (1 - t) ** 0.6 + 1.6).path, color);
    const mantle =
      "M66 60C68 50 76 46 90 45C126 44 164 50 192 60C164 70 126 76 90 75C76 74 68 70 66 60Z";
    return [
      shape(
        "M118 48C134 30 154 26 164 30C170 40 180 52 192 60C180 68 170 80 164 90C154 94 134 90 118 72Z",
        "#f0b3ab",
      ),
      arm(
        [
          [52, 56],
          [30, 42],
          [8, 44],
        ],
        4,
        "#d98a86",
      ),
      arm(
        [
          [52, 64],
          [30, 78],
          [6, 74],
        ],
        4,
        "#d98a86",
      ),
      shape(
        "M4 44C4 38 14 38 18 43C14 49 4 50 4 44ZM2 74C2 68 12 68 16 73C12 79 2 80 2 74Z",
        "#d98a86",
      ),
      arm(
        [
          [54, 56],
          [36, 52],
          [22, 54],
        ],
        7,
        "#e8a19a",
      ),
      arm(
        [
          [54, 64],
          [36, 68],
          [20, 65],
        ],
        7,
        "#e8a19a",
      ),
      arm(
        [
          [54, 60],
          [36, 60],
          [20, 59],
        ],
        7,
        "#f0b3ab",
      ),
      `<clipPath id="b"><path d="${mantle}"/></clipPath>`,
      shape(mantle, "#f3bdb3"),
      `<g clip-path="url(#b)">`,
      shape(
        "M60 60C80 46 140 44 196 58L196 40L60 40Z",
        "#d9807c",
        opacity(0.75),
      ),
      [
        [84, 62],
        [98, 66],
        [112, 61],
        [126, 66],
        [140, 61],
        [90, 54],
        [106, 53],
        [122, 54],
        [138, 53],
        [154, 58],
      ]
        .map(([x, y], i) => circle(x, y, 1.5 + (i % 2) * 0.7, "#b85a5c"))
        .join(""),
      "</g>",
      shape(
        "M46 60C46 51 54 48 64 49C70 51 72 69 64 71C54 72 46 69 46 60Z",
        "#e8a19a",
      ),
      eye(58, 59, 6, "#e6f1f4"),
    ].join("");
  },
  "silurus-glanis": () =>
    drawFish({
      length: 156,
      height: 37,
      deepest: 0.2,
      belly: 0.54,
      snout: 0.92,
      tip: -1,
      stalk: 9,
      colors: ["#4b5c56", "#7c8f83", "#dbe0d0"],
      backTo: 0.4,
      bellyFrom: 0.74,
      fins: "#5f7268",
      tail: { kind: "round", span: 11, length: 17 },
      dorsal: [{ from: 0.29, to: 0.34, height: 11, shape: "round" }],
      anal: [{ from: 0.44, to: 0.985, height: 9, shape: "even", lean: 0.1 }],
      pelvic: { at: 0.4, length: 11 },
      pectoral: { at: 0.24, length: 18, y: 0.8 },
      eye: { at: 0.1, y: 0.3, size: 3 },
      mouth: { length: 24, drop: 5 },
      marks: (f) =>
        f.spots(22, 3.4, "#3c4b46", {
          from: 0.1,
          to: 0.66,
          start: 0.24,
          seed: 2,
          extra: opacity(0.5),
        }),
      behind: (f) =>
        barbel(
          [
            [f.x(0.05), f.axis - 3],
            [f.x(-0.05), f.axis - 22],
            [f.x(-0.02), f.axis - 40],
            [f.x(0.09), f.axis - 46],
          ],
          "#5f7268",
          3.4,
        ) +
        barbel(
          [
            [f.x(0.08), f.axis + 14],
            [f.x(0.03), f.axis + 28],
            [f.x(0.1), f.axis + 36],
          ],
          "#7c8f83",
          2.8,
        ) +
        barbel(
          [
            [f.x(0.14), f.axis + 16],
            [f.x(0.13), f.axis + 27],
            [f.x(0.2), f.axis + 32],
          ],
          "#7c8f83",
          2.8,
        ),
      front: (f) =>
        barbel(
          [
            [f.x(0.055), f.axis + 1],
            [f.x(-0.03), f.axis + 16],
            [f.x(0.0), f.axis + 36],
            [f.x(0.12), f.axis + 44],
          ],
          "#4b5c56",
          3.4,
        ),
    }),
  "cyprinus-carpio": () =>
    carp({
      length: 128,
      height: 58,
      belly: 0.46,
      snout: 0.36,
      tip: 7,
      stalk: 17,
      colors: ["#8a6a35", "#c79a4f", "#f3dca3"],
      fins: "#a5793b",
      tail: { kind: "fork", span: 26, length: 34 },
      dorsal: [{ from: 0.36, to: 0.82, height: 17, shape: "high" }],
      anal: [{ from: 0.72, to: 0.83, height: 14, shape: "high" }],
      pectoral: { at: 0.25, length: 24, y: 0.78 },
      eye: { at: 0.14, y: 0.32, size: 4.8, iris: "#fbe7b0" },
      marks: (f) =>
        scales(f, "#7b5a28", 0.3, 0.93, 6) + gill(f, 0.24, "#5c421b", 0.5),
      front: (f) =>
        barbel(
          [
            [f.x(0.045), f.axis + 10],
            [f.x(0.03), f.axis + 19],
          ],
          "#c79a4f",
          2.8,
        ) +
        barbel(
          [
            [f.x(0.02), f.axis + 7],
            [f.x(-0.02), f.axis + 13],
          ],
          "#c79a4f",
          2.4,
        ),
    }),
  "luciobarbus-graellsii": () =>
    carp({
      length: 142,
      height: 38,
      snout: 0.25,
      tip: 5,
      belly: 0.46,
      colors: ["#7d7646", "#b9ad70", "#f2ebcd"],
      fins: "#b68a55",
      marks: (f) =>
        scales(f, "#6d6637", 0.28, 0.95, 4) + gill(f, 0.22, "#4f4a25", 0.45),
      front: (f) =>
        barbel(
          [
            [f.x(0.01), f.axis + 8],
            [f.x(-0.03), f.axis + 14],
            [f.x(-0.025), f.axis + 21],
          ],
          "#a99c5f",
          2.6,
        ) +
        barbel(
          [
            [f.x(0.06), f.axis + 11],
            [f.x(0.04), f.axis + 18],
            [f.x(0.06), f.axis + 25],
          ],
          "#a99c5f",
          2.6,
        ),
    }),
  "luciobarbus-comizo": () =>
    carp({
      length: 150,
      height: 34,
      snout: 0,
      deepest: 0.42,
      tip: 4,
      belly: 0.46,
      colors: ["#6f7d63", "#aebb9a", "#f0f2e0"],
      fins: "#8f9b7b",
      eye: { at: 0.17, y: 0.3, size: 4.2 },
      mouth: { length: 12, drop: 2 },
      marks: (f) =>
        scales(f, "#5d6b51", 0.32, 0.95, 4) + gill(f, 0.27, "#3f4c36", 0.45),
      front: (f) =>
        barbel(
          [
            [f.x(0.03), f.axis + 7],
            [f.x(-0.01), f.axis + 13],
            [f.x(0), f.axis + 19],
          ],
          "#9aa886",
          2.6,
        ) +
        barbel(
          [
            [f.x(0.09), f.axis + 10],
            [f.x(0.07), f.axis + 17],
            [f.x(0.09), f.axis + 24],
          ],
          "#9aa886",
          2.6,
        ),
    }),
  "micropterus-salmoides": () =>
    bass({
      length: 130,
      height: 48,
      snout: 0.38,
      tip: 3,
      stalk: 15,
      colors: ["#5d7d3f", "#a5bd77", "#f3f5dd"],
      fins: "#7f9a5a",
      tail: { kind: "fork", span: 21, length: 28 },
      dorsal: [
        { from: 0.35, to: 0.58, height: 12, spines: 9, shape: "round" },
        { from: 0.6, to: 0.82, height: 16, shape: "round" },
      ],
      anal: [{ from: 0.66, to: 0.82, height: 14, shape: "round" }],
      mouth: { length: 26, drop: 10 },
      eye: { at: 0.15, y: 0.28, size: 5 },
      marks: (f) => {
        const wavy = (sign: -1 | 1) =>
          every(0.12, 1.06, 18).map((t, i): Point => [
            f.x(t),
            f.y(t, 0.48) + sign * (t < 0.3 ? 1.6 : [2.4, 6, 4.4][i % 3]),
          ]);
        return (
          shape(curve([...wavy(-1), ...wavy(1).reverse()], true), "#3d5629") +
          gill(f, 0.28, "#2d4120", 0.45)
        );
      },
    }),
  "esox-lucius": () =>
    drawFish({
      length: 158,
      height: 33,
      deepest: 0.5,
      belly: 0.52,
      snout: 0,
      tip: 2,
      stalk: 12,
      colors: ["#4f6b3c", "#8ba264", "#eef0d2"],
      fins: "#a58a4c",
      tail: { kind: "fork", span: 19, length: 26 },
      dorsal: [{ from: 0.75, to: 0.92, height: 16, shape: "round" }],
      anal: [{ from: 0.77, to: 0.92, height: 14, shape: "round" }],
      pelvic: { at: 0.54, length: 13 },
      pectoral: { at: 0.28, length: 14, y: 0.78 },
      eye: { at: 0.17, y: 0.26, size: 4.4, iris: "#f8e39a" },
      marks: (f) =>
        f.spots(34, 2.5, "#e9edb7", {
          from: 0.12,
          to: 0.72,
          start: 0.26,
          end: 0.97,
        }) + gill(f, 0.26, "#2f4322", 0.5),
      front: (f) =>
        line(
          `M${f.x(0)} ${f.axis + 2.6}Q${f.x(0.09)} ${f.axis + 5} ${f.x(0.17)} ${f.axis + 6}`,
          "#2f4322",
          2,
          opacity(0.75),
        ) +
        shape(
          `M${f.x(-0.02)} ${f.axis + 2.6}L${f.x(0.06)} ${f.axis + 4}L${f.x(0.06)} ${f.axis + 8}Z`,
          "#dfe3bd",
        ),
    }),
  "sander-lucioperca": () =>
    bass({
      length: 148,
      height: 36,
      snout: 0.12,
      tip: 2,
      colors: ["#5f7466", "#a9b8a4", "#f0f3e8"],
      fins: "#93a28a",
      dorsal: [
        { from: 0.31, to: 0.54, height: 15, spines: 10, shape: "round" },
        { from: 0.57, to: 0.83, height: 13, shape: "high" },
      ],
      mouth: { length: 22, drop: 6 },
      eye: { at: 0.14, y: 0.3, size: 5.2, iris: "#eaf4d5" },
      marks: (f) =>
        f.bars(every(0.3, 0.94, 9), 6, "#42564a", {
          to: 0.6,
          extra: opacity(0.65),
        }) + gill(f, 0.25, "#2d3d33", 0.45),
    }),
  "perca-fluviatilis": () =>
    bass({
      length: 126,
      height: 50,
      belly: 0.44,
      snout: 0.3,
      tip: 5,
      stalk: 12,
      colors: ["#6d8a3a", "#c0c763", "#f8f4d7"],
      fins: "#e8663f",
      dorsal: [
        {
          from: 0.3,
          to: 0.56,
          height: 18,
          spines: 10,
          shape: "round",
          color: "#8a9a59",
        },
        { from: 0.59, to: 0.79, height: 13, shape: "high", color: "#b9b867" },
      ],
      pectoral: { at: 0.28, length: 20, y: 0.68, color: "#f0c26a" },
      mouth: { length: 15, drop: 4 },
      marks: (f) =>
        f.bars(every(0.32, 0.92, 6), 8, "#3f5a26", {
          to: 0.8,
          extra: opacity(0.85),
        }) + gill(f, 0.26, "#33481d", 0.45),
      behind: (f) => circle(f.x(0.57), f.top(0.57) - 5, 4.4, "#2b3b1b"),
    }),
  "salmo-trutta": () =>
    trout({
      colors: ["#7d6034", "#cba35c", "#f8ebc6"],
      fins: "#c08e4f",
      marks: (f) =>
        f.spots(20, 2.4, "#3b2d1a", { from: 0.06, to: 0.5, start: 0.12 }) +
        every(0.28, 0.9, 7)
          .map((t, i) => {
            const y = f.y(t, i % 2 ? 0.62 : 0.5);
            return (
              circle(f.x(t), y, 3.8, "#f8e3b4") +
              circle(f.x(t), y, 2.4, "#d8432f")
            );
          })
          .join("") +
        gill(f, 0.22, "#52401f", 0.45),
    }),
  "oncorhynchus-mykiss": () =>
    trout({
      colors: ["#5d8876", "#c4d6cd", "#f5f8f3"],
      fins: "#8aa699",
      marks: (f) =>
        f.band(0.4, 0.58, "#ee8d91", 0.06, 1, opacity(0.85)) +
        f.spots(40, 1.6, "#24382f", {
          from: 0.04,
          to: 0.62,
          start: 0.1,
          end: 0.99,
        }) +
        gill(f, 0.22, "#2f4a3e", 0.4),
      front: (f) =>
        [
          [6, -7],
          [12, 0],
          [8, 7],
          [17, -11],
          [17, 10],
          [20, 1],
        ]
          .map(([x, y]) => circle(f.end + x, f.axis + y, 1.4, "#24382f"))
          .join(""),
    }),
  "tinca-tinca": () =>
    carp({
      length: 128,
      height: 48,
      stalk: 21,
      snout: 0.42,
      tip: 4,
      colors: ["#4f6636", "#95a352", "#ead98c"],
      fins: "#4f5f3c",
      tail: { kind: "flat", span: 18, length: 26 },
      dorsal: [{ from: 0.45, to: 0.62, height: 18, shape: "round" }],
      anal: [{ from: 0.72, to: 0.84, height: 14, shape: "round" }],
      eye: { at: 0.13, y: 0.32, size: 4, iris: "#f07a3e" },
      marks: (f) =>
        gill(f, 0.23, "#33421f", 0.45) +
        f.stripe(0.44, "#5d6d30", 1.4, 0.24, 1, opacity(0.6)),
      front: (f) =>
        barbel(
          [
            [f.x(0.03), f.axis + 7],
            [f.x(0.015), f.axis + 13],
          ],
          "#95a352",
          2.4,
        ),
    }),
  "alburnus-alburnus": () =>
    carp({
      length: 138,
      height: 27,
      belly: 0.58,
      snout: 0.3,
      tip: -3,
      stalk: 8,
      colors: ["#4d8f97", "#cfe0e3", "#f7fbfb"],
      backTo: 0.26,
      fins: "#a9bfc3",
      dorsal: [{ from: 0.55, to: 0.66, height: 14, shape: "high" }],
      anal: [{ from: 0.62, to: 0.84, height: 11, shape: "high" }],
      pelvic: { at: 0.46, length: 12 },
      pectoral: { at: 0.23, length: 17 },
      eye: { at: 0.09, y: 0.36, size: 5 },
      mouth: { length: 8, drop: 6 },
      marks: (f) =>
        gill(f, 0.2) + f.stripe(0.3, "#8fd0d3", 2, 0.22, 1, opacity(0.9)),
    }),
  "carassius-auratus": () =>
    carp({
      length: 118,
      height: 57,
      snout: 0.45,
      tip: 5,
      stalk: 16,
      colors: ["#d9702b", "#f5a03c", "#fde0a0"],
      fins: "#ee8a35",
      tail: { kind: "fork", span: 26, length: 33 },
      dorsal: [{ from: 0.36, to: 0.82, height: 15, shape: "high" }],
      pectoral: { at: 0.27, length: 21, y: 0.76 },
      eye: { at: 0.15, y: 0.34, size: 5 },
      marks: (f) =>
        scales(f, "#c55a1d", 0.31, 0.92, 5) + gill(f, 0.26, "#9c4212", 0.45),
    }),
  "scardinius-erythrophthalmus": () =>
    carp({
      length: 120,
      height: 51,
      belly: 0.54,
      snout: 0.4,
      tip: -1,
      colors: ["#7f8d4e", "#d8c67a", "#faf3d2"],
      fins: "#e4512f",
      dorsal: [
        { from: 0.54, to: 0.68, height: 18, shape: "high", color: "#b5623d" },
      ],
      mouth: { length: 8, drop: 7 },
      eye: { at: 0.13, y: 0.36, size: 5, iris: "#f7b23c" },
      marks: (f) =>
        scales(f, "#a28f45", 0.3, 0.93, 5) + gill(f, 0.24, "#5c5a27", 0.4),
    }),
  "rutilus-rutilus": () =>
    carp({
      length: 124,
      height: 47,
      snout: 0.42,
      tip: 3,
      colors: ["#5f8494", "#bfd1d6", "#f4f8f8"],
      fins: "#e87a4c",
      dorsal: [
        { from: 0.46, to: 0.6, height: 18, shape: "high", color: "#9a9a8a" },
      ],
      tail: { kind: "fork", span: 23, length: 31, color: "#c08a6c" },
      eye: { at: 0.13, y: 0.36, size: 5.2, iris: "#ee5f3c" },
      marks: (f) => scales(f, "#7f9ca8", 0.3, 0.93, 5) + gill(f, 0.24),
    }),
  "squalius-laietanus": () =>
    carp({
      length: 140,
      height: 36,
      snout: 0.55,
      tip: 1,
      colors: ["#5f7581", "#b3c2c6", "#f1f5f3"],
      fins: "#c79a74",
      dorsal: [
        { from: 0.48, to: 0.61, height: 17, shape: "high", color: "#7d9099" },
      ],
      tail: { kind: "fork", span: 21, length: 30, color: "#6b808a" },
      mouth: { length: 12, drop: 4 },
      marks: (f) => scales(f, "#51666f", 0.27, 0.96, 4) + gill(f, 0.21),
    }),
  "ameiurus-melas": () =>
    drawFish({
      length: 128,
      height: 46,
      deepest: 0.34,
      belly: 0.52,
      snout: 0.62,
      tip: 4,
      stalk: 16,
      colors: ["#3f4238", "#6a6b52", "#e6d99c"],
      backTo: 0.42,
      bellyFrom: 0.7,
      fins: "#4b4d40",
      tail: { kind: "flat", span: 17, length: 25 },
      dorsal: [
        { from: 0.33, to: 0.44, height: 19, shape: "high" },
        { from: 0.78, to: 0.86, height: 9, shape: "round" },
      ],
      anal: [{ from: 0.6, to: 0.88, height: 12, shape: "round" }],
      pelvic: { at: 0.52, length: 13 },
      pectoral: { at: 0.26, length: 19, y: 0.82 },
      eye: { at: 0.14, y: 0.34, size: 3.4 },
      mouth: { length: 18, drop: 4 },
      marks: (f) => gill(f, 0.26, "#23251d", 0.4),
      behind: (f) =>
        barbel(
          [
            [f.x(0.08), f.axis - 4],
            [f.x(0.02), f.axis - 17],
            [f.x(-0.05), f.axis - 24],
          ],
          "#3f4238",
          2.8,
        ) +
        barbel(
          [
            [f.x(0.1), f.axis + 16],
            [f.x(0.06), f.axis + 28],
            [f.x(0.1), f.axis + 36],
          ],
          "#8a8868",
          2.8,
        ) +
        barbel(
          [
            [f.x(0.17), f.axis + 19],
            [f.x(0.16), f.axis + 29],
            [f.x(0.22), f.axis + 35],
          ],
          "#8a8868",
          2.8,
        ),
      front: (f) =>
        barbel(
          [
            [f.x(0.05), f.axis + 5],
            [f.x(-0.06), f.axis + 14],
            [f.x(-0.1), f.axis + 30],
          ],
          "#3f4238",
          3.2,
        ),
    }),
  "lepomis-gibbosus": () =>
    bream({
      length: 108,
      height: 68,
      deepest: 0.44,
      belly: 0.5,
      snout: 0.42,
      tip: 3,
      stalk: 15,
      colors: ["#3f8f86", "#a8b85a", "#f6a23f"],
      bellyFrom: 0.64,
      fins: "#7aa27a",
      tail: { kind: "flat", span: 19, length: 26 },
      dorsal: [
        { from: 0.32, to: 0.6, height: 12, spines: 9 },
        { from: 0.6, to: 0.88, height: 17, shape: "round" },
      ],
      anal: [{ from: 0.64, to: 0.88, height: 15, shape: "round" }],
      eye: { at: 0.19, y: 0.34, size: 5.4, iris: "#f9d98a" },
      mouth: { length: 8, drop: 2 },
      marks: (f) =>
        f.spots(24, 2.4, "#e8772f", { from: 0.16, to: 0.62, start: 0.36 }) +
        [0.52, 0.64, 0.77]
          .map((s) =>
            line(`M${f.x(0.06)} ${f.y(0.1, s)}q8 -4 13 0t14 -2`, "#2f9fc4", 2),
          )
          .join("") +
        circle(f.x(0.345), f.y(0.345, 0.42), 5.4, "#1d3036") +
        circle(f.x(0.385), f.y(0.385, 0.42), 2.6, "#e5412c"),
    }),
  "anguilla-anguilla": () =>
    eel({
      points: [
        [12, 72],
        [34, 72],
        [62, 62],
        [92, 46],
        [122, 50],
        [146, 70],
        [172, 74],
        [190, 60],
      ],
      width: (t) => snake(t, 7, 16),
      colors: ["#56683c", "#93a05a", "#f0e7ae"],
      fin: "#74834a",
      finHeight: 4,
      finFrom: 0.36,
      eye: [20, 69, 3],
      front:
        line("M12 74Q18 75.5 24 74.5", ink, 1.6, opacity(0.5)) +
        shape("M38 72C46 68 53 71 54 77C47 80 40 78 38 72Z", "#6a7a42"),
    }),
  "parachondrostoma-miegii": () =>
    carp({
      length: 136,
      height: 31,
      snout: 0.5,
      tip: 2,
      stalk: 10,
      colors: ["#6d7f74", "#c3cec4", "#f4f7f1"],
      backTo: 0.3,
      fins: "#dd9a5c",
      dorsal: [
        { from: 0.46, to: 0.59, height: 16, shape: "high", color: "#9aa68f" },
      ],
      tail: { kind: "fork", span: 20, length: 29, color: "#a9aa8c" },
      eye: { at: 0.105, y: 0.38, size: 4.8 },
      mouth: { length: 4, drop: 5 },
      marks: (f) =>
        f.band(0.38, 0.52, "#5f7566", 0.2, 1, opacity(0.55)) + gill(f, 0.21),
    }),
};

// Trout and the little adipose fin near the tail.
function trout(
  options: Partial<FishOptions> & Pick<FishOptions, "colors" | "fins">,
) {
  return carp({
    length: 140,
    height: 38,
    snout: 0.34,
    tip: 2,
    stalk: 14,
    tail: { kind: "flat", span: 18, length: 26 },
    dorsal: [
      { from: 0.42, to: 0.57, height: 16, shape: "high" },
      { from: 0.79, to: 0.84, height: 9, shape: "round", lean: 0.7 },
    ],
    anal: [{ from: 0.7, to: 0.81, height: 13, shape: "high" }],
    pelvic: { at: 0.52, length: 14 },
    mouth: { length: 17, drop: 5 },
    eye: { at: 0.12, y: 0.34, size: 4.8 },
    ...options,
  });
}

mkdirSync("public/species", { recursive: true });
for (const [id, draw] of Object.entries(drawings)) {
  writeFileSync(`public/species/${id}.svg`, svg(draw()));
}
console.log(`${Object.keys(drawings).length} species drawn`);
