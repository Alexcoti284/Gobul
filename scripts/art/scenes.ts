// The places at the top of each page, by day and by night. They are wider than
// any screen, with what matters in the middle and a calm left side for the
// title.
import * as THREE from "three";

import {
  colors as c,
  cup,
  house,
  lighthouse,
  pin,
  placed,
  tackle,
  flatten,
} from "./icons";
import {
  ball,
  box,
  fin,
  mix,
  part,
  randomFrom,
  shadeCorners,
  Shape,
  tower,
  tube,
  type Color,
  type Point,
} from "./kit";
import { kingfishModel, lureModel, rodModel, troutModel } from "./models";
import { boat, chest, kelp, rock, starfish } from "./props";
import { createRenderer, lookAt } from "./stage";

type Mood = "light" | "dark";

/** A patch of sea, flat on the whole and broken into facets. */
export function sea(
  [width, depth]: [number, number],
  {
    cell = 1.2,
    height = 0.12,
    low = "#5a969f",
    high = "#a6c9c8",
    seed = 1,
    far = 0,
  } = {},
) {
  const random = randomFrom(seed);
  const [nx, nz] = [Math.ceil(width / cell), Math.ceil(depth / cell)];
  const grid = Array.from({ length: nz + 1 }, (_, z) =>
    Array.from({ length: nx + 1 }, (_, x) => {
      const edge = x === 0 || z === 0 || x === nx || z === nz ? 0 : 1;
      return new THREE.Vector3(
        (x / nx - 0.5) * width + (random() - 0.5) * cell * 0.55 * edge,
        (random() - 0.5) * 2 * height,
        (z / nz) * depth - depth + (random() - 0.5) * cell * 0.55 * edge + far,
      );
    }),
  );
  const shape = new Shape();
  for (let z = 0; z < nz; z++)
    for (let x = 0; x < nx; x++) {
      const [a, b, d, e] = [
        grid[z][x],
        grid[z][x + 1],
        grid[z + 1][x],
        grid[z + 1][x + 1],
      ];
      const corners = (x + z) % 2 ? [a, d, b, b, d, e] : [a, d, e, a, e, b];
      shape.points.push(...corners.map((point) => point.clone()));
    }
  return shape.paint(
    (_, normal) =>
      mix(
        low,
        high,
        0.42 + (normal.z * 2.4 - normal.x * 1.6) * (0.12 / height) * 0.42,
      ),
    0.03,
    seed,
  );
}

/** The bottom of the sea, with the ripples that the current leaves. */
export function sand(
  [width, depth]: [number, number],
  { cell = 0.7, low = "#b59a78", high = "#e2cda6", seed = 1 } = {},
) {
  const random = randomFrom(seed);
  const [nx, nz] = [Math.ceil(width / cell), Math.ceil(depth / cell)];
  const height = (x: number, z: number) =>
    Math.sin(z * 2.1 + Math.sin(x * 0.7) * 1.1 + x * 0.24) * 0.09 +
    Math.sin(x * 0.33 + z * 0.2 + seed) * 0.22;
  const grid = Array.from({ length: nz + 1 }, (_, z) =>
    Array.from({ length: nx + 1 }, (_, x) => {
      const px = (x / nx - 0.5) * width + (random() - 0.5) * cell * 0.35;
      const pz = (z / nz) * depth - depth + (random() - 0.5) * cell * 0.35;
      return new THREE.Vector3(
        px,
        height(px, pz) + (random() - 0.5) * 0.04,
        pz,
      );
    }),
  );
  const shape = new Shape();
  for (let z = 0; z < nz; z++)
    for (let x = 0; x < nx; x++) {
      const [a, b, d, e] = [
        grid[z][x],
        grid[z][x + 1],
        grid[z + 1][x],
        grid[z + 1][x + 1],
      ];
      const corners = (x + z) % 2 ? [a, d, b, b, d, e] : [a, d, e, a, e, b];
      shape.points.push(...corners.map((point) => point.clone()));
    }
  return shape.paint(
    (_, normal) => mix(low, high, 0.55 + normal.z * 1.2 - normal.x * 0.7),
    0.035,
    seed,
  );
}

/** Land seen from the sea: rock at the bottom and grass on top. */
export function hill(
  seed: number,
  [width, height, depth]: Point,
  {
    grass = "#7f9f86",
    dry = "#a9b08a",
    stone = "#8c8790",
    dark = "#6b6775",
  } = {},
) {
  const random = randomFrom(seed);
  const rings = [
    { y: 0, r: 1 },
    { y: 0.16, r: 0.96 },
    { y: 0.42, r: 0.78 },
    { y: 0.72, r: 0.5 },
    { y: 0.95, r: 0.2 },
    { y: 1, r: 0.03 },
  ];
  const sides = 13;
  const wobble = Array.from({ length: sides }, () => 0.82 + random() * 0.36);
  const lean = (random() - 0.5) * 0.3;
  return tower(
    rings.map(({ y, r }) => ({
      y: y * height,
      x: r,
      z: r,
      at: [lean * y, 0] as [number, number],
    })),
    sides,
  )
    .each((point) => {
      const angle = Math.atan2(point.z, point.x);
      const i = Math.round(((angle / (Math.PI * 2) + 1) % 1) * sides) % sides;
      point.x *= wobble[i] * (width / 2);
      point.z *= wobble[(i + 3) % sides] * (depth / 2);
    })
    .jitter(Math.min(width, height) * 0.035, seed)
    .each((point) => {
      if (point.y < height * 0.05) point.y = -0.2;
    })
    .paint(
      (at, normal) => {
        if (at.y < height * 0.2 || normal.y < 0.32)
          return mix(dark, stone, normal.y + 0.3 + at.y / height / 2);
        return mix(grass, dry, normal.y * 0.8 - 0.1 + random() * 0.25);
      },
      0.05,
      seed,
    );
}

export function cloud(
  seed: number,
  size: number,
  color = "#fbfcfa",
  under = "#e6eeee",
) {
  const random = randomFrom(seed);
  const shape = new Shape();
  for (let i = 0; i < 5; i++) {
    const t = i / 4 - 0.5;
    const r = 0.62 * (1 - Math.abs(t) * 1.1) + random() * 0.18;
    shape.add(
      ball(r, 1)
        .scale(1.25, 0.72, 0.9)
        .move(t * 2.5, r * 0.4 + random() * 0.1, (random() - 0.5) * 0.4),
    );
  }
  return shape
    .each((point) => {
      point.y = Math.max(point.y, -0.12);
    })
    .jitter(0.03, seed)
    .scale(size)
    .paint((_, normal) => mix(under, color, normal.y * 0.6 + 0.5), 0.02, seed);
}

export function pine(seed: number, height: number) {
  const random = randomFrom(seed);
  const spin = random();
  const color = mix("#4f7567", "#6b8f74", random());
  return [
    tower(
      [
        { y: 0, x: 0.09 },
        { y: 0.3, x: 0.07 },
      ],
      5,
      c.woodDark,
    ),
    ...[0, 1, 2].map((i) =>
      tower(
        [
          { y: 0.22 + i * 0.24, x: 0.36 - i * 0.09 },
          { y: 0.3 + i * 0.24, x: 0.34 - i * 0.09 },
          { y: 0.62 + i * 0.24, x: 0.02 },
        ],
        7,
        undefined,
        spin + i * 0.4,
      ).paint(
        (_, normal) => mix(color, "#a5b98c", normal.y * 0.8 - 0.15),
        0.07,
        seed + i,
      ),
    ),
  ].map((shape) => shape.scale(height));
}

/** Goes from x = 0 to the right, over the water. */
export function pier(length: number, width = 1.5) {
  const planks = Math.round(length / 0.34);
  const random = randomFrom(9);
  return [
    ...Array.from({ length: planks }, (_, i) =>
      box(
        [0.29, 0.09, width * (0.96 + random() * 0.08)],
        mix(c.wood, "#d3b48a", random()),
        0.02,
      ).move(0.17 + i * 0.34, 0.62 + (random() - 0.5) * 0.02, 0),
    ),
    ...[-1, 1].map((side) =>
      box([length, 0.1, 0.1], c.woodDark, 0.02).move(
        length / 2,
        0.52,
        side * width * 0.36,
      ),
    ),
    ...Array.from({ length: Math.floor(length / 1.7) + 1 }, (_, i) =>
      [-1, 1].map((side) =>
        tower(
          [
            { y: -1.2, x: 0.1 },
            { y: 0.98 + random() * 0.1, x: 0.095 },
          ],
          7,
          mix(c.woodDark, "#6d5241", random()),
        ).move(0.2 + i * 1.7, 0, side * width * 0.5),
      ),
    ).flat(),
  ];
}

const crate = (size: number) => [
  box([size, size * 0.8, size], c.wood, 0.03),
  ...[0.12, 0.5].map((y) =>
    box([size * 1.04, size * 0.14, size * 1.04], c.woodDark, 0.02).move(
      0,
      y * size,
      0,
    ),
  ),
];

const barrel = () => [
  tower(
    [
      { y: 0, x: 0.3 },
      { y: 0.4, x: 0.38 },
      { y: 0.8, x: 0.3 },
    ],
    10,
    c.wood,
  ),
  ...[0.14, 0.62].map((y) =>
    tower(
      [
        { y, x: 0.345 },
        { y: y + 0.07, x: 0.35 },
      ],
      10,
      c.steelDark,
    ),
  ),
];

export const buoy = (color: Color = c.coral) => [
  tower(
    [
      { y: -0.3, x: 0.3 },
      { y: 0, x: 0.52 },
      { y: 0.24, x: 0.5 },
      { y: 0.34, x: 0.3 },
    ],
    10,
    undefined,
  ).paint((at) => (at.y > 0.02 && at.y < 0.16 ? c.cream : color), 0.05),
  tower(
    [
      { y: 0.32, x: 0.26 },
      { y: 0.95, x: 0.1 },
    ],
    6,
    color,
  ),
  ball(0.13, 0, "#ffd772").move(0, 1.05, 0),
];

/** Fish that are only a shape, far away. */
const school = (count: number, seed: number, area: Point, color: Color) => {
  const random = randomFrom(seed);
  return Array.from({ length: count }, () => {
    const size = 0.16 + random() * 0.12;
    return fin(
      [
        [-1, 0],
        [-0.3, 0.34],
        [0.5, 0.12],
        [1, 0.4],
        [1, -0.4],
        [0.5, -0.12],
        [-0.3, -0.34],
      ].map(([x, y]): [number, number] => [x * size, y * size]),
      size * 0.35,
      color,
    )
      .turn(0, (random() - 0.5) * 30, 0)
      .move(
        (random() - 0.5) * area[0],
        (random() - 0.5) * area[1],
        (random() - 0.5) * area[2],
      );
  });
};

type Place = {
  shapes: Shape[];
  /** They shine at night, when they are lit. */
  lights?: { shape: Shape; at: Point; reach: number }[];
  water?: boolean; // under the sea
  camera: {
    size: number;
    at: Point;
    side?: number;
    above?: number;
    fov?: number;
  };
  haze: [near: number, far: number];
};

const warm = "#ffd98a";

const coast = (seed = 1) => [
  hill(seed + 1, [16, 3.2, 8]).move(-17, 0, -26),
  hill(seed + 2, [13, 2.2, 7]).move(-6, 0, -30),
  hill(seed + 3, [18, 4.4, 9]).move(16, 0, -28),
  hill(seed + 4, [12, 2.6, 7]).move(27, 0, -24),
];

const places: Record<string, () => Promise<Place> | Place> = {
  // The bay with its lighthouse, and a cabin at the shore.
  bay() {
    const island = hill(12, [8.5, 1.5, 5]).move(5.4, 0, -7);
    return {
      shapes: [
        sea([90, 60], { cell: 1.7, height: 0.14, far: 9 }),
        ...coast(),
        island,
        ...placed(lighthouse(), 4.6, 1.15, -7.4, 1.5),
        ...placed(house(), 7.2, 0.62, -5.4, 0.62),
        ...[
          [2.6, 0.62, -7.2, 1.1],
          [8.9, 0.5, -6.6, 1.3],
          [6.3, 1.2, -8, 1.2],
          [9.7, 0.3, -7.1, 0.9],
        ].flatMap(([x, y, z, s], i) =>
          pine(i + 3, s).map((shape) => shape.move(x, y, z)),
        ),
        ...pier(3, 0.8).map((shape) =>
          shape.scale(0.8).turn(0, -72).move(6.4, 0, -4.8),
        ),
        ...placed(boat(), 1.2, 0.02, -2.6, 0.62).map((shape) =>
          shape.turn(0, 0),
        ),
        rock(3, [1.8, 1, 1.4]).move(-3.2, 0, -5.4),
        rock(5, [1, 0.7, 0.9]).move(-1.9, 0, -5.9),
        cloud(3, 1.3).move(-13, 5.2, -24),
        cloud(7, 1).move(13.5, 5.6, -24),
        cloud(9, 0.7).move(1.5, 6, -28),
      ],
      lights: [
        {
          shape: tower(
            [
              { y: 1.53, x: 0.23 },
              { y: 1.84, x: 0.23 },
            ],
            8,
            warm,
            0.5,
          )
            .scale(1.5)
            .move(4.6, 1.15, -7.4),
          at: [4.6, 3.7, -6],
          reach: 10,
        },
        {
          shape: box([0.4, 0.38, 0.08], warm, 0.02)
            .move(0.38, 0.38, 0.64)
            .scale(0.62)
            .move(7.2, 0.62, -5.4),
          at: [7.3, 1.1, -4.4],
          reach: 4,
        },
      ],
      camera: { size: 7.4, at: [1.6, 2.3, -5], side: -6, above: 9, fov: 24 },
      haze: [14, 60],
    };
  },

  // A pier at first light, with everything ready to go.
  async pier() {
    const rods = await Promise.all(
      [0, 1, 2].map(async (i) =>
        (await rodModel())
          .scale(1.6, 2.5, 1.6)
          .turn(0, 200)
          .turn(-10, 0, -10 - i * 9)
          .move(4.4 + i * 0.22, 0.6, -2.4),
      ),
    );
    return {
      shapes: [
        sea([90, 60], {
          cell: 1.6,
          height: 0.12,
          far: 9,
          low: "#62979c",
          high: "#bdd2ca",
        }),
        ...coast(8),
        ...pier(16, 2).map((shape) => shape.move(2.2, 0, -2)),
        ...rods,
        ...placed(tackle(), 5.9, 0.7, -2.2, 0.42),
        ...barrel().map((shape) => shape.move(8.6, 0.68, -2.5)),
        ...crate(0.6).map((shape) => shape.turn(0, 20).move(7.6, 0.68, -2.4)),
        ...boat().map((shape) =>
          shape.scale(0.86).turn(0, 8).move(4.4, 0.05, 0.7),
        ),
        ...lantern().map((shape) => shape.move(2.5, 0.68, -1)),
        rock(4, [1.6, 0.9, 1.3]).move(-3.6, 0, -4.6),
        rock(8, [2.4, 1.3, 1.7]).move(-5.3, 0, -5.6),
        cloud(5, 1.2).move(-8, 5.4, -24),
        cloud(2, 0.9).move(9.5, 5.8, -26),
      ],
      lights: [
        {
          shape: box([0.2, 0.26, 0.2], warm, 0.03).move(2.5, 1.68, -1),
          at: [2.6, 1.9, -0.6],
          reach: 6,
        },
      ],
      camera: { size: 6.4, at: [2.6, 1.9, -2], side: -10, above: 11, fov: 24 },
      haze: [14, 58],
    };
  },

  // Under the water, among the rocks.
  async reef() {
    const random = randomFrom(4);
    const plants = Array.from({ length: 26 }, (_, i) => {
      const x = (random() - 0.5) * 34;
      const z = -random() * 11 - 1;
      return kelp(i + 1, 1.2 + random() * 2.6, "#3f6a5c", "#8fa665").move(
        x,
        0,
        z,
      );
    });
    return {
      water: true,
      shapes: [
        sand([64, 40], { low: "#9d9080", high: "#d9c8a4" }).move(0, 0, 8),
        ...plants,
        rock(3, [5, 3.2, 3.4], "#66596b", "#a08f98").move(8.6, 0, -6),
        rock(6, [3.2, 2, 2.6], "#66596b", "#a08f98").move(5.6, 0, -4.6),
        rock(9, [2, 1.1, 1.7], "#675f73", "#9d8f9b").move(3.4, 0, -3),
        rock(11, [7, 4.4, 4], "#5d5468", "#8f8393").move(-13, 0, -9),
        rock(12, [3, 1.5, 2.4], "#675f73", "#9d8f9b").move(-7.8, 0, -5),
        rock(14, [9, 6, 5], "#5d5468", "#8f8393").move(16.5, 0, -11),
        starfish(0.34).move(2.4, 0.16, -0.8),
        starfish(0.24, "#c9675a").move(4.9, 0.2, -1.5),
        (await troutModel()).scale(0.95).turn(0, 24, 4).move(3.1, 2.3, -3.4),
        (await kingfishModel()).scale(1.15).turn(0, -14, -3).move(7, 3.6, -7),
        ...school(16, 5, [7, 2, 4], "#7fb3b8").map((shape) =>
          shape.move(-1, 4, -10),
        ),
      ],
      camera: { size: 6, at: [1.4, 2.2, -4], side: -4, above: 7, fov: 26 },
      haze: [7, 26],
    };
  },

  // The islands from the air, with a pin on each good place.
  islands() {
    const land = (
      seed: number,
      x: number,
      z: number,
      w: number,
      h: number,
      d: number,
    ) => [
      hill(seed + 20, [w * 1.35, 0.16, d * 1.35], {
        grass: "#d9c9a0",
        dry: "#e6d8b2",
        stone: "#cbb98f",
        dark: "#b8a680",
      }).move(x, 0.02, z),
      hill(seed, [w, h, d]).move(x, 0.05, z),
    ];
    return {
      shapes: [
        sea([80, 60], {
          cell: 1.9,
          height: 0.12,
          far: 22,
          low: "#58969f",
          high: "#98c2c2",
        }),
        ...land(3, 3.6, -4, 6.6, 1.5, 4.6),
        ...land(6, 10.6, -1.4, 4.2, 1, 3),
        ...land(9, -3.2, -8.5, 5, 1.2, 3.4),
        ...land(14, 14.8, -9, 7, 1.9, 5),
        ...land(17, 6.4, 3.4, 2.4, 0.5, 1.8),
        ...land(19, -10.5, -3, 4.4, 1, 3.2),
        ...land(23, -15, -11, 7, 1.7, 5),
        ...placed(pin(), 2.7, 1.2, -3.4, 0.72),
        ...placed(pin(), 10.4, 0.9, -1.2, 0.58),
        ...placed(pin(), 6.4, 0.45, 3.4, 0.5),
        ...[
          [4.6, 1.2, -5.2, 0.9],
          [5.4, 0.9, -4.3, 0.8],
          [1.7, 0.8, -4.9, 0.8],
          [11.5, 0.7, -2, 0.7],
          [-3.4, 1, -8.2, 0.9],
          [-10.3, 0.9, -3, 0.8],
        ].flatMap(([x, y, z, s], i) =>
          pine(i + 1, s).map((shape) => shape.move(x, y, z)),
        ),
        ...placed(boat(), 0.2, 0.05, 1.8, 0.4),
        ...placed(buoy(), 8.4, 0.05, 1.6, 0.42),
      ],
      lights: (
        [
          [2.7, 1.2, -3.4, 0.72],
          [10.4, 0.9, -1.2, 0.58],
          [6.4, 0.45, 3.4, 0.5],
        ] as const
      ).map(([x, y, z, size]) => ({
        shape: ball(0.37, 1, warm)
          .scale(1, 1, 0.5)
          .move(0, 1.4, 0.58)
          .scale(size)
          .move(x, y, z),
        at: [x, y + 1.4, z + 1.3] as Point,
        reach: 5,
      })),
      camera: {
        size: 10.5,
        at: [2.6, 0.6, -2.4],
        side: -16,
        above: 34,
        fov: 22,
      },
      haze: [40, 90],
    };
  },

  // What the angler takes along, on the boards of the boathouse.
  async deck() {
    const wall = Array.from({ length: 52 }, (_, i) =>
      box(
        [0.745, 6, 0.1],
        mix("#5d8590", "#7fa3a8", randomFrom(i + 2)()),
        0.02,
      ).move(-15.4 + i * 0.75, 0, -1.4),
    );
    const floor = Array.from({ length: 12 }, (_, i) =>
      box(
        [42, 0.1, 0.435],
        mix(c.wood, "#cfae83", randomFrom(i + 7)()),
        0.02,
      ).move(3, -0.1, -1.1 + i * 0.44),
    );
    const rods = await Promise.all(
      [0, 1, 2, 3].map(async (i) =>
        (await rodModel())
          .scale(1.9, 3.5, 1.9)
          .turn(0, 200)
          .turn(-7, 0, 3 - i * 1.6)
          .move(6.9 + i * 0.55, 0, -0.75),
      ),
    );
    return {
      shapes: [
        ...wall,
        ...floor,
        ...rods,
        box([2.6, 0.12, 0.2], c.woodDark, 0.03).move(7.7, 1.5, -1.24),
        ...placed(tackle(), 3.3, 0, 0.1, 0.86).map((shape) => shape),
        ...placed(tackle(), 11.2, 0, 0, 0.7),
        ...barrel().map((shape) => shape.scale(1.35).move(5.5, 0, -0.35)),
        (await lureModel()).scale(0.95).turn(0, 30, 80).move(4.9, 0.16, 1.0),
        (await lureModel()).scale(0.8).turn(0, -30, 80).move(1.9, 0.14, 1.1),
        ...crate(0.9).map((shape) => shape.turn(0, -14).move(-0.4, 0, -0.5)),
        ...placed(buoy(), -0.4, 1.0, -0.5, 0.5),
        box([5.2, 0.12, 0.4], c.woodDark, 0.03).move(-6.4, 2.2, -1.2),
        ...[-8, -6.9, -5.6, -4.6].flatMap((x, i) =>
          crate(0.42 + (i % 2) * 0.1).map((shape) =>
            shape.move(x, 2.32, -1.15),
          ),
        ),
        ...hatPegs(),
      ],
      lights: [
        {
          shape: ball(0.16, 0, warm).move(5.2, 3.5, -1),
          at: [5.2, 3.2, 0.4],
          reach: 9,
        },
      ],
      camera: { size: 4.7, at: [3.2, 1.35, 0], side: -7, above: 9, fov: 24 },
      haze: [90, 200],
    };
  },

  // Rocks in a row, each one higher than the last.
  stacks() {
    const heights = [1, 1.5, 1.2, 2.2, 2.9, 2.5, 3.8, 4.6];
    return {
      shapes: [
        sea([90, 60], { cell: 1.7, height: 0.14, far: 9 }),
        ...coast(4),
        ...heights.map((h, i) =>
          hill(i + 40, [1.7, h, 1.6]).move(
            -2.6 + i * 1.75,
            0,
            -5.5 + Math.sin(i * 2) * 0.5,
          ),
        ),
        ...placed(buoy(), -4.4, 0, -2.4, 0.6),
        ...placed(lighthouse(), 11.6, 0.1, -6.4, 1.9),
        cloud(4, 1.2).move(-11, 5.6, -24),
        cloud(6, 0.8).move(1, 6, -28),
      ],
      lights: [
        {
          shape: tower(
            [
              { y: 1.53, x: 0.23 },
              { y: 1.84, x: 0.23 },
            ],
            8,
            warm,
            0.5,
          )
            .scale(1.9)
            .move(11.6, 0.1, -6.4),
          at: [11, 3.6, -4.6],
          reach: 13,
        },
      ],
      camera: { size: 7, at: [2, 2.3, -5], side: -6, above: 8, fov: 24 },
      haze: [14, 60],
    };
  },

  // Three rocks for three places.
  podium() {
    const block = (x: number, h: number, w: number, seed: number) =>
      tower(
        [
          { y: -0.3, x: w * 0.62, z: w * 0.56 },
          { y: h * 0.5, x: w * 0.54, z: w * 0.5 },
          { y: h, x: w * 0.5, z: w * 0.46 },
          { y: h + 0.01, x: w * 0.2, z: w * 0.2 },
        ],
        9,
        undefined,
        0.5,
      )
        .jitter(0.05, seed)
        .paint(
          (_, normal) =>
            normal.y > 0.7
              ? mix("#8fa884", "#b4ba90", randomFrom(seed)())
              : mix("#6b6775", "#9a949c", normal.x * -0.4 + 0.5),
          0.05,
          seed,
        )
        .move(x, 0, -4.4);
    return {
      shapes: [
        sea([90, 60], { cell: 1.7, height: 0.13, far: 9 }),
        ...coast(6),
        block(4.6, 2.7, 2.3, 2),
        block(2.4, 1.9, 2.1, 5),
        block(6.8, 1.4, 2.1, 7),
        ...placed(cup(), 4.6, 2.72, -4.4, 0.62),
        ...placed(cup("#c3d0d6", "#8fa1ab"), 2.4, 1.92, -4.4, 0.48),
        ...placed(cup("#cf9264", "#a56b45"), 6.8, 1.42, -4.4, 0.42),
        rock(4, [1.4, 0.8, 1.1]).move(9, 0, -3),
        rock(2, [1.2, 0.7, 1]).move(0, 0, -2.6),
        ...placed(buoy(), 9.8, 0, -5.4, 0.6),
        cloud(8, 1.2).move(-10, 5.2, -24),
        cloud(3, 0.9).move(14, 5.6, -24),
      ],
      lights: [
        {
          shape: ball(0.13, 0, warm).scale(0.6).move(9.8, 0.63, -5.4),
          at: [4.4, 4.4, -2.2],
          reach: 7,
        },
      ],
      camera: { size: 6.4, at: [2.4, 2.1, -4], side: -6, above: 8, fov: 24 },
      haze: [14, 60],
    };
  },

  // The hiding place of the chests.
  cave() {
    const stones = Array.from({ length: 22 }, (_, i) => {
      const angle = (i / 21) * Math.PI;
      const random = randomFrom(i + 60);
      const r = 8.6 + random() * 1.6;
      return rock(
        i + 60,
        [4 + random() * 2, 3.4 + random() * 1.6, 4],
        "#4a4a60",
        "#7f7a92",
      ).move(
        4 + Math.cos(angle) * r * 1.5,
        Math.sin(angle) * r * 0.68 - 0.9,
        -5.5 - random() * 2,
      );
    });
    const closed = (() => {
      const rig = chest();
      for (const name of ["pearls", "glow"])
        rig.getObjectByName(name)!.visible = false;
      return flatten(rig);
    })();
    const opened = (() => {
      const rig = chest();
      rig.getObjectByName("lid")!.rotation.x = -1.8;
      return flatten(rig);
    })();
    return {
      water: true,
      shapes: [
        sand([60, 34], { low: "#8d8379", high: "#d5c39d" }).move(0, 0, 8),
        ...stones,
        opened.scale(1.15).turn(0, -10).move(5.2, 0.05, -2.2),
        closed.copy().scale(0.85).turn(0, 24).move(7.4, 0.05, -2.8),
        closed.copy().scale(0.7).turn(0, 8).move(7.3, 0.86, -3),
        ...[0, 1, 2, 3, 4, 5].map((i) =>
          kelp(i + 30, 1.6 + (i % 3) * 0.6, "#3f6a5c", "#8fa665").move(
            -5 + i * 0.9 + (i > 2 ? 11 : 0),
            0,
            -3.4 - (i % 2),
          ),
        ),
        starfish(0.3).move(3.6, 0.14, -0.6),
        starfish(0.22, "#c9675a").move(6.6, 0.12, -0.4),
        rock(7, [1.5, 0.8, 1.2], "#66596b", "#a08f98").move(2.6, 0, -2.8),
      ],
      lights: [
        {
          shape: box([1.3, 0.06, 0.74], warm, 0.01)
            .move(0, 0.62, 0)
            .scale(1.15)
            .turn(0, -10)
            .move(5.2, 0.05, -2.2),
          at: [5.2, 1.7, -1.4],
          reach: 7,
        },
      ],
      camera: { size: 5.2, at: [2.6, 1.8, -2], side: -5, above: 8, fov: 26 },
      haze: [8, 30],
    };
  },

  // A beach to meet, with the fire on.
  beach() {
    const umbrella = (x: number, z: number, a: Color, b: Color) => {
      const top = tower(
        [
          { y: 1.5, x: 1.15 },
          { y: 1.78, x: 0.72 },
          { y: 1.95, x: 0.05 },
        ],
        8,
        undefined,
        0.5,
      );
      let i = 0;
      top.paint(
        (at) =>
          (Math.floor(((Math.atan2(at.z, at.x) / Math.PI + 1) / 2) * 8 + 0.5) +
            (i++ && 0)) %
          2
            ? a
            : b,
        0.04,
      );
      return [
        tube(
          [
            [0, 0, 0],
            [0, 1.9, 0],
          ],
          [0.045],
          6,
          c.woodDark,
        ),
        top,
      ].map((shape) => shape.turn(0, 0, 9).move(x, 0, z));
    };
    const logs = [0, 60, 120].map((angle) =>
      tube(
        [
          [-0.42, 0.08, 0],
          [0.42, 0.18, 0],
        ],
        [0.09],
        6,
        c.woodDark,
      )
        .turn(0, angle)
        .move(5.4, 0.05, -2.6),
    );
    const flame = [
      tower(
        [
          { y: 0.12, x: 0.26 },
          { y: 0.4, x: 0.24 },
          { y: 0.98, x: 0.02 },
        ],
        6,
        "#e88a4e",
      ),
      tower(
        [
          { y: 0.14, x: 0.16 },
          { y: 0.34, x: 0.14 },
          { y: 0.7, x: 0.02 },
        ],
        6,
        "#ffd98a",
      ).move(0.03, 0, 0.13),
    ].map((shape) => shape.move(5.4, 0.05, -2.6));
    return {
      shapes: [
        sand([60, 12], { low: "#c9b48c", high: "#eadbb8" }).move(0, 0, 6),
        sea([90, 40], {
          cell: 1.6,
          height: 0.1,
          far: -5.4,
          low: "#5a969f",
          high: "#aacdca",
        }).move(0, -0.05, 0),
        ...coast(12),
        ...umbrella(8.4, -2.6, c.coral, c.cream),
        ...umbrella(1.7, -3.4, c.teal, c.cream),
        ...logs,
        ...flame,
        box([0.7, 0.42, 0.44], c.blue, 0.05).move(7.3, 0, -1.9),
        box([0.74, 0.12, 0.48], c.cream, 0.03).move(7.3, 0.42, -1.9),
        ...boat().map((shape) =>
          shape.scale(0.8).turn(0, 24, 9).move(11.6, 0.35, -3.8),
        ),
        tube(
          [
            [4.1, 0.14, -1.5],
            [5.2, 0.14, -1.1],
          ],
          [0.16],
          8,
          c.wood,
        ),
        rock(4, [1.8, 0.9, 1.3]).move(-2.6, 0, -5.4),
        starfish(0.26).move(3.3, 0.1, -0.7),
        cloud(4, 1.2).move(-12, 4.9, -24),
        cloud(6, 0.8).move(12, 5.4, -28),
      ],
      lights: [
        { shape: flame[1].copy().scale(1.01), at: [5.4, 0.9, -2.2], reach: 7 },
      ],
      camera: { size: 5.6, at: [2.8, 1.7, -3], side: -6, above: 9, fov: 24 },
      haze: [14, 58],
    };
  },
};

const lantern = () => [
  tube(
    [
      [-0.3, 0, 0],
      [-0.3, 1.5, 0],
      [0, 1.56, 0],
      [0, 1.32, 0],
    ],
    [0.05, 0.045, 0.03, 0.02],
    6,
    c.woodDark,
  ),
  box([0.2, 0.26, 0.2], c.cream, 0.03).move(0, 1, 0),
  box([0.28, 0.06, 0.28], c.navy, 0.02).move(0, 1.26, 0),
  box([0.26, 0.05, 0.26], c.navy, 0.02).move(0, 0.96, 0),
];

function hatPegs() {
  return [
    box([2.4, 0.1, 0.1], c.woodDark, 0.02).move(0.6, 3, -1.25),
    ...[-0.3, 0.6, 1.5].map((x) =>
      tube(
        [
          [x, 3, -1.2],
          [x, 3.06, -0.95],
        ],
        [0.04],
        5,
        c.gold,
      ),
    ),
  ];
}

/** The colours of the air or the water, from top to bottom. */
const airs = {
  light: { sky: ["#b9d8df", "#e9f0ea"], haze: "#d9e9e7" },
  dark: { sky: ["#0d1d2e", "#2a4a5f"], haze: "#223f52" },
  lightWater: { sky: ["#8cc6c8", "#4d99a3"], haze: "#6fb0b5" },
  darkWater: { sky: ["#1c4a5b", "#0f2e40"], haze: "#173e50" },
};

const facets = new THREE.MeshLambertMaterial({
  vertexColors: true,
  flatShading: true,
});

function lightsOf(mood: Mood, water = false) {
  const day = mood === "light";
  const group = new THREE.Group();
  const sky = new THREE.HemisphereLight(
    day ? "#f0f9f9" : "#7fa5c4",
    day ? "#a39bab" : "#26364d",
    day ? 2.1 : water ? 1.25 : 1.05,
  );
  const sun = new THREE.DirectionalLight(
    day ? "#fff2df" : "#b9d3ee",
    day ? 2.1 : 0.95,
  );
  sun.position.set(-9, 13, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.04;
  Object.assign(sun.shadow.camera, {
    left: -22,
    right: 22,
    top: 16,
    bottom: -16,
    near: 0.5,
    far: 70,
  });
  group.add(sky, sun, sun.target);
  return group;
}

export const placeNames = Object.keys(places);

const built = new Map<
  string,
  Promise<{ place: Place; mesh: THREE.Object3D }>
>();
const build = (name: string) => {
  if (!built.has(name))
    built.set(
      name,
      (async () => {
        const place = await places[name]();
        const mesh = shadeCorners(part(name, [0, 0, 0], place.shapes), {
          strength: 0.42,
          reach: 1.4,
          ground: false,
          rays: 72,
        });
        return { place, mesh };
      })(),
    );
  return built.get(name)!;
};

/** Draws one of them, and gives its canvas. */
export async function drawPlace(
  name: string,
  mood: Mood,
  width: number,
  height: number,
) {
  const { place, mesh } = await build(name);
  const { sky, haze } = airs[place.water ? (`${mood}Water` as const) : mood];
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(haze, ...place.haze);
  scene.add(lightsOf(mood, place.water));
  mesh.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    node.material = facets;
    node.castShadow = node.receiveShadow = true;
  });
  scene.add(mesh);
  if (mood === "dark" && place.lights)
    for (const { shape, at, reach } of place.lights) {
      scene.add(
        new THREE.Mesh(
          shape.copy().scale(1.004).geometry(),
          new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }),
        ),
      );
      const lamp = new THREE.PointLight("#ffc56e", 26, reach, 1.4);
      lamp.position.set(...at);
      scene.add(lamp);
    }

  const renderer = createRenderer(width * 2, height * 2);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const { size, at, ...angle } = place.camera;
  renderer.render(scene, lookAt(size, at, { ...angle, ratio: width / height }));

  const element = document.createElement("canvas");
  [element.width, element.height] = [width, height];
  const context = element.getContext("2d")!;
  context.imageSmoothingQuality = "high";
  const gradient = context.createLinearGradient(0, 0, 0, height * 0.62);
  gradient.addColorStop(0, sky[0]);
  gradient.addColorStop(1, sky[1]);
  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);
  if (mood === "dark" && !place.water) {
    const random = randomFrom(3);
    for (let i = 0; i < 46; i++) {
      context.fillStyle = `rgba(236, 244, 250, ${0.25 + random() * 0.6})`;
      const s = 1.4 + random() * 2;
      context.fillRect(random() * width, random() * height * 0.4, s, s);
    }
  }
  context.drawImage(renderer.domElement, 0, 0, width, height);
  renderer.dispose();
  renderer.forceContextLoss();
  return element;
}
