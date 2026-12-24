// What the catfish can wear. Each hat stands on the point where it touches the
// head.
import type { Hat } from "@/data/rewards";

import { disc } from "./face";
import {
  ball,
  box,
  fin,
  mix,
  slab,
  tower,
  tube,
  type Color,
  type Point,
  type Shape,
} from "./kit";

const navy = "#2c4a63";
const cream = "#f3efe0";
const gold = "#e8b958";
const coral = "#d9694f";

/** A flat brim whose sides can curl up. */
const brim = (
  x: number,
  z: number,
  color: Color,
  under: Color,
  curl = 0,
  drop = 0,
) =>
  tower(
    [
      { y: 0.0, x: 0.36, z: 0.33 },
      { y: 0.01, x, z },
      { y: 0.055, x: x * 1.02, z: z * 1.02 },
      { y: 0.075, x: 0.36, z: 0.33 },
    ],
    12,
  )
    .each((point) => {
      point.y += Math.max(0, Math.abs(point.x) - 0.3) ** 2 * curl;
      point.y -= Math.max(0, Math.hypot(point.x, point.z) - 0.36) * drop;
    })
    .paint((_, normal) => (normal.y > 0 ? color : under), 0.05);

const loop = (
  radius: number,
  y: number,
  thick: number,
  color: Color,
  sides = 12,
) =>
  tube(
    Array.from({ length: sides + 1 }, (_, i): Point => {
      const angle = (i / sides) * Math.PI * 2;
      return [Math.cos(angle) * radius, y, Math.sin(angle) * radius * 0.92];
    }),
    [thick],
    5,
    color,
    [0, 1, 0],
  );

/** The one of the logo, and the first that everybody has. */
function felt() {
  const [color, dark, band] = ["#d9b27c", "#c1965f", "#d9735f"];
  return [
    brim(0.62, 0.54, color, dark, 1.5),
    tower(
      [
        { y: 0.05, x: 0.37, z: 0.34 },
        { y: 0.2, x: 0.375, z: 0.345 },
        { y: 0.2, x: 0.355, z: 0.325 },
        { y: 0.62, x: 0.34, z: 0.3 },
        { y: 0.74, x: 0.3, z: 0.25 },
        { y: 0.68, x: 0.12, z: 0.1 },
      ],
      10,
      undefined,
      0.5,
    ).paint((at) => (at.y < 0.19 ? band : at.y > 0.68 ? dark : color), 0.05),
  ];
}

/** For the rain: longer behind, so the water does not run down the neck. */
function rain() {
  const [color, dark] = ["#edc04f", "#cf9a35"];
  return [
    brim(0.58, 0.52, color, dark, 0, 0.5).each((point) => {
      if (point.z < -0.2) point.set(point.x, point.y - 0.1, point.z - 0.14);
    }),
    tower(
      [
        { y: 0.03, x: 0.42, z: 0.39 },
        { y: 0.3, x: 0.37, z: 0.34 },
        { y: 0.47, x: 0.22, z: 0.2 },
        { y: 0.51, x: 0.06, z: 0.05 },
      ],
      8,
      undefined,
      0.5,
    ).paint((at) => mix(dark, color, at.y * 2 + 0.3), 0.06),
    loop(0.43, 0.09, 0.028, dark),
  ];
}

function beanie() {
  const [color, dark] = ["#cf5f50", "#b04a42"];
  return [
    tower(
      [
        { y: 0.0, x: 0.44, z: 0.41 },
        { y: 0.02, x: 0.48, z: 0.45 },
        { y: 0.17, x: 0.48, z: 0.45 },
        { y: 0.19, x: 0.43, z: 0.4 },
      ],
      12,
      cream,
    ),
    tower(
      [
        { y: 0.17, x: 0.42, z: 0.39 },
        { y: 0.4, x: 0.37, z: 0.34 },
        { y: 0.56, x: 0.2, z: 0.18 },
        { y: 0.59, x: 0.05, z: 0.05 },
      ],
      12,
    ).paint(
      (at) => (at.y > 0.28 && at.y < 0.42 ? cream : at.y < 0.28 ? color : dark),
      0.05,
    ),
    ball(0.13, 1, cream).jitter(0.02, 3).paint(cream, 0.05).move(0, 0.66, 0),
  ];
}

function captain() {
  const white = "#f4f6f2";
  const anchor = (
    [
      [
        [-0.016, -0.06],
        [0.016, -0.06],
        [0.016, 0.075],
        [-0.016, 0.075],
      ],
      [
        [-0.045, 0.035],
        [0.045, 0.035],
        [0.045, 0.058],
        [-0.045, 0.058],
      ],
      [
        [-0.075, -0.015],
        [0, -0.082],
        [0.075, -0.015],
        [0, -0.045],
      ],
    ] as [number, number][][]
  ).map((outline) => slab(outline, 0.03, gold).move(0, 0.128, 0.392));
  return [
    tower(
      [
        { y: 0.0, x: 0.4, z: 0.37 },
        { y: 0.21, x: 0.41, z: 0.38 },
      ],
      12,
      navy,
    ),
    tower(
      [
        { y: 0.2, x: 0.42, z: 0.39 },
        { y: 0.34, x: 0.55, z: 0.5, at: [0, 0.02], tilt: 0.05 },
        { y: 0.41, x: 0.5, z: 0.45, at: [0, 0.02], tilt: 0.05 },
        { y: 0.44, x: 0.2, z: 0.18, tilt: 0.02 },
      ],
      12,
      white,
    ),
    // The peak.
    fin(
      [
        [-0.36, 0.02],
        [-0.3, -0.16],
        [-0.12, -0.27],
        [0.12, -0.27],
        [0.3, -0.16],
        [0.36, 0.02],
        [0, 0.09],
      ],
      0.07,
      "#1f3547",
    )
      .turn(-74)
      .move(0, 0.03, 0.33),
    // The cord goes around the band, one step for each of its sides.
    tube(
      [-60, -30, 0, 30, 60].map((angle): Point => {
        const turn = (angle * Math.PI) / 180;
        return [Math.sin(turn) * 0.415, 0.045, Math.cos(turn) * 0.385];
      }),
      [0.02],
      5,
      gold,
      [0, 1, 0],
    ),
    ...anchor,
  ];
}

function straw() {
  const [color, dark] = ["#e9cc84", "#c9a254"];
  return [
    brim(0.86, 0.74, color, dark, 0.12, 0.12),
    tower(
      [
        { y: 0.04, x: 0.38, z: 0.35 },
        { y: 0.17, x: 0.38, z: 0.35 },
        { y: 0.36, x: 0.33, z: 0.3 },
        { y: 0.44, x: 0.2, z: 0.18 },
      ],
      10,
      undefined,
      0.5,
    ).paint((at) => (at.y < 0.17 ? "#3f8f9a" : color), 0.08),
  ];
}

/** With the flies stuck in the band, as the river anglers do. */
function bucket() {
  const [color, dark] = ["#8d9a72", "#707c58"];
  const fly = (angle: number, a: Color, b: Color) => [
    fin(
      [
        [0, 0.02],
        [0.05, 0.12],
        [0.0, 0.15],
        [-0.05, 0.12],
      ],
      0.05,
      a,
    )
      .move(0, 0.13, 0.42)
      .turn(0, angle),
    fin(
      [
        [0, 0.02],
        [0.04, -0.07],
        [-0.04, -0.07],
      ],
      0.05,
      b,
    )
      .move(0, 0.13, 0.42)
      .turn(0, angle),
  ];
  return [
    brim(0.6, 0.54, color, dark, 0, 0.62),
    tower(
      [
        { y: 0.03, x: 0.4, z: 0.37 },
        { y: 0.16, x: 0.385, z: 0.355 },
        { y: 0.4, x: 0.33, z: 0.3 },
        { y: 0.43, x: 0.2, z: 0.18 },
      ],
      10,
      undefined,
      0.5,
    ).paint((at) => (at.y < 0.15 ? dark : color), 0.06),
    ...fly(-38, "#e3764f", cream),
    ...fly(2, "#58aab4", "#f0c663"),
    ...fly(40, "#f0c663", "#d9694f"),
  ];
}

/** The red cap of the fishermen of the Catalan coast. */
function barretina() {
  const [color, dark] = ["#c94b42", "#33343f"];
  return [
    tower(
      [
        { y: 0.0, x: 0.41, z: 0.38 },
        { y: 0.03, x: 0.44, z: 0.41 },
        { y: 0.15, x: 0.44, z: 0.41 },
        { y: 0.17, x: 0.4, z: 0.37 },
      ],
      12,
      dark,
    ),
    tube(
      [
        [0, 0.15, 0],
        [0.0, 0.36, 0],
        [0.1, 0.55, 0.02],
        [0.32, 0.6, 0.06],
        [0.52, 0.46, 0.1],
        [0.58, 0.26, 0.12],
      ],
      [0.4, 0.37, 0.27, 0.19, 0.14, 0.09],
      9,
      color,
    )
      .jitter(0.012, 4)
      .paint((at) => mix("#b23f39", color, at.y * 1.6), 0.05),
  ];
}

/** Half a float, big enough to be seen from the shore. */
function buoy() {
  return [
    tower(
      [
        { y: -0.02, x: 0.43, z: 0.4 },
        { y: 0.07, x: 0.47, z: 0.44 },
        { y: 0.17, x: 0.47, z: 0.44 },
        { y: 0.3, x: 0.4, z: 0.37 },
        { y: 0.44, x: 0.24, z: 0.22 },
        { y: 0.49, x: 0.09, z: 0.09 },
      ],
      12,
    ).paint((at) => (at.y < 0.12 ? cream : coral), 0.05),
    tube(
      [
        [0, 0.46, 0],
        [0, 0.72, 0],
      ],
      [0.055, 0.045],
      6,
      gold,
    ),
    ball(0.075, 0, "#fff2c4").move(0, 0.76, 0),
  ];
}

/** The mask is up on the forehead: there is nothing to see out of the water. */
function snorkel() {
  const [rubber, glass] = ["#33586b", "#a9dbe0"];
  return [
    loop(0.6, -0.06, 0.05, rubber, 14).scale(1, 1, 0.92),
    box([0.86, 0.3, 0.14], rubber, 0.06).turn(-24).move(0, -0.1, 0.5),
    ...[-0.21, 0.21].map((x) =>
      box(
        [0.33, 0.2, 0.06],
        (_, normal) => (normal.x > 0.2 ? "#d9f0f0" : glass),
        0.05,
      )
        .turn(-24)
        .move(x, -0.04, 0.57),
    ),
    tube(
      [
        [0.66, -0.26, 0.2],
        [0.7, 0.0, 0.14],
        [0.7, 0.42, 0.06],
        [0.62, 0.62, 0.02],
      ],
      [0.062],
      7,
      coral,
    ),
    tube(
      [
        [0.625, 0.6, 0.02],
        [0.58, 0.72, 0.0],
      ],
      [0.07],
      7,
      cream,
    ),
  ];
}

function crown() {
  const points = 7;
  const shape = tower(
    [
      { y: 0.0, x: 0.39, z: 0.36 },
      { y: 0.02, x: 0.42, z: 0.39 },
      { y: 0.16, x: 0.42, z: 0.39 },
      { y: 0.14, x: 0.3, z: 0.27 },
    ],
    14,
    gold,
  );
  const tips = Array.from({ length: points }, (_, i) => {
    const angle = (i / points) * 360;
    return [
      fin(
        [
          [-0.14, 0.1],
          [0.14, 0.1],
          [0, 0.42],
        ],
        0.1,
        i % 2 ? gold : mix(gold, "#fff0b8", 0.3),
      )
        .move(0, 0, 0.38)
        .turn(0, angle)
        .scale(1, 1, 0.93),
      ball(0.06, 0, "#f7f4ea")
        .move(0, 0.45, 0.38)
        .turn(0, angle)
        .scale(1, 1, 0.93),
    ];
  }).flat();
  return [
    shape,
    ...tips,
    slab(disc(0.055, 6), 0.05, coral).move(0, 0.09, 0.405),
    slab(disc(0.04, 6), 0.05, "#58aab4").move(0.19, 0.09, 0.365),
    slab(disc(0.04, 6), 0.05, "#58aab4").move(-0.19, 0.09, 0.365),
  ];
}

export const hats = {
  felt,
  rain,
  beanie,
  captain,
  straw,
  bucket,
  barretina,
  buoy,
  snorkel,
  crown,
} satisfies Record<Hat, () => Shape[]>;
