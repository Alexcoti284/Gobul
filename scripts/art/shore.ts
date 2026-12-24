// The coast of the landing, seen from the sea: the hills, the village at their
// feet, the cape with its lighthouse and the boats that work at night.
import * as THREE from "three";

import { disc } from "./face";
import { gull } from "./fish";
import { colors as c, lighthouse } from "./icons";
import {
  box,
  mix,
  part,
  randomFrom,
  shadeCorners,
  Shape,
  slab,
  tower,
  triangles,
  tube,
  type Point,
} from "./kit";
import {
  blob,
  carve,
  facing,
  heightAt,
  joined,
  range,
  rock,
  worn,
  type Solid,
} from "./rocks";

const place = (shapes: Shape[], x: number, y: number, z: number, turn = 0) =>
  shapes.map((shape) => shape.turn(0, turn).move(x, y, z));

// ---- The village ------------------------------------------------------------

const DARK = "#5d7480"; // a window with nobody at home

/** White walls and a tiled roof. The windows go apart, because at night they
 *  turn on and off. */
function house(seed: number, [w, h, d]: Point) {
  const random = randomFrom(seed);
  const tiles = mix("#c9785c", "#d99a72", random());
  const slope = 0.16 + random() * 0.12;
  const walls = [
    box([w, h, d], mix("#f4f1e6", "#e8dfcb", random()), 0),
    // One side of the roof is longer than the other.
    slab(
      [
        [-w * 0.56, h - 0.02],
        [w * 0.56, h - 0.02],
        [w * (random() - 0.5) * 0.5, h + slope],
      ],
      d * 1.08,
      tiles,
    ),
  ];
  const windows: Shape[] = [];
  const [columns, floors] = [w > 0.62 ? 2 : 1, h > 0.62 ? 2 : 1];
  for (let floor = 0; floor < floors; floor++)
    for (let column = 0; column < columns; column++) {
      const x = columns === 1 ? 0 : (column - 0.5) * w * 0.5;
      const y = h * (floors === 1 ? 0.5 : 0.24 + floor * 0.42);
      windows.push(pane(0.15, 0.19).move(x, y, d / 2 + 0.012));
    }
  return { walls, windows };
}

const pane = (w: number, h: number) =>
  triangles(
    [
      [
        [-w / 2, 0, 0],
        [w / 2, 0, 0],
        [w / 2, h, 0],
        [-w / 2, h, 0],
      ],
    ],
    DARK,
  );

/** The one of every village here: a square tower at one side. */
function church() {
  const walls = [
    box([1.05, 0.95, 1.1], "#f4f1e6", 0),
    slab(
      [
        [-0.6, 0.93],
        [0.6, 0.93],
        [0, 1.26],
      ],
      1.16,
      "#c9785c",
    ),
    box([0.44, 1.75, 0.44], "#efe9da", 0).move(-0.68, 0, 0.1),
    tower(
      [
        { y: 1.72, x: 0.36 },
        { y: 2.12, x: 0.02 },
      ],
      4,
      "#c9785c",
      0.5,
    ).move(-0.68, 0, 0.1),
  ];
  return {
    walls,
    windows: [
      pane(0.18, 0.28).move(-0.68, 1.26, 0.33),
      pane(0.2, 0.3).move(0, 0.4, 0.56),
    ],
  };
}

/** The pines of this coast look like umbrellas, and next to them grow
 *  cypresses. */
export function tree(seed: number, size: number) {
  const random = randomFrom(seed * 31);
  const color = mix("#5f8468", "#7f9a6c", random());
  const leaves = (_: THREE.Vector3, normal: THREE.Vector3) =>
    mix(mix(color, "#3f6257", 0.35), "#a9b98a", normal.y * 0.8 + 0.1);
  if (random() < 0.3)
    return [
      tower(
        [
          { y: -0.1, x: 0.07 },
          { y: 0.3, x: 0.15 },
          { y: 1.15, x: 0.01 },
        ],
        5,
        undefined,
        random(),
      )
        .paint(leaves, 0.05, seed)
        .scale(size),
    ];
  const lean = (random() - 0.5) * 0.16;
  return [
    tube(
      [
        [0, -0.12, 0],
        [lean, 0.62, 0],
      ],
      [0.045, 0.03],
      3,
      c.woodDark,
    ),
    tower(
      [
        { y: 0.5, x: 0.16 },
        { y: 0.62, x: 0.47 },
        { y: 0.84, x: 0.2 },
      ],
      6,
      undefined,
      random(),
    )
      .jitter(0.03, seed)
      .move(lean, 0, 0)
      .paint(leaves, 0.05, seed),
  ].map((shape) => shape.scale(size));
}

// ---- The coast --------------------------------------------------------------

export function coast() {
  const { shape: hills, solid } = range(
    [
      { seed: 2, size: [16, 3, 7.5], at: [-16, 0, -28] },
      { seed: 3, size: [15, 1.9, 7], at: [-4.6, 0, -29.5] },
      { seed: 9, size: [14, 2.5, 7], at: [6, 0, -30] },
      { seed: 4, size: [17, 4.3, 8], at: [16.5, 0, -28] },
      { seed: 5, size: [13, 2.5, 7], at: [29, 0, -26.5] },
      { seed: 6, size: [14, 2.6, 7], at: [-29.5, 0, -27] },
    ],
    { cell: 1.15 },
  );
  // The village lies on a terrace by the water.
  const quay = -22.6;
  const terrace: Solid = (x, y, z) =>
    Math.max(
      Math.abs(x + 0.6) - 9.4 - Math.sin(z * 2) * 0.2,
      Math.abs(z - quay + 1.3) - 1.75 + Math.sin(x * 1.3) * 0.14,
      y - 0.3 - Math.max(0, quay - z) * 0.16,
    );
  const ground = carve(
    terrace,
    [
      [-11, -0.8, quay - 3.8],
      [9.8, 1.4, quay + 1.4],
    ],
    0.62,
    8,
  ).paint((at, normal) =>
    normal.y > 0.6
      ? mix("#a9b38f", "#cabf9c", at.z - quay + 0.7)
      : mix("#8f8885", "#b3aaa0", 0.4 + normal.y * 0.5 - normal.x * 0.3),
  );

  const random = randomFrom(21);
  const walls: Shape[] = [];
  const windows: Shape[] = [];
  const add = (
    { walls: a, windows: b }: { walls: Shape[]; windows: Shape[] },
    x: number,
    z: number,
    turn: number,
  ) => {
    const y = heightAt(terrace, x, z) - 0.04;
    walls.push(...place(a, x, y, z, turn));
    windows.push(...place(b, x, y, z, turn));
  };
  // Two rows with streets between them, and room for the church.
  for (const [row, z, from] of [
    [0, quay - 0.55, -9.3],
    [1, quay - 1.75, -8.8],
  ])
    for (let x = from, i = 0; x < 8.2; i++) {
      const w = 0.5 + random() * 0.42;
      const h = 0.5 + random() * 0.42 + row * 0.16;
      const isChurch = Math.abs(x + 3.9) < 1.35 && row === 1;
      if (!isChurch && random() > 0.14)
        add(
          house(i * 7 + row * 40 + 3, [w, h, 0.62]),
          x + w / 2,
          z + (random() - 0.5) * 0.22,
          (random() - 0.5) * 16,
        );
      x += w + 0.1 + random() * 0.5;
    }
  add(church(), -3.9, quay - 1.8, -6);

  // In small groves.
  const trees = Array.from({ length: 44 }, (_, i) => {
    const x = Math.floor(i / 4) * 6.2 - 34 + random() * 4.4;
    const z = -26.4 - random() * 3.4;
    const y = heightAt(solid, x, z);
    return y < 0.6 ? [] : place(tree(i + 3, 0.62 + random() * 0.5), x, y, z);
  }).flat();

  return part(
    "coast",
    [0, 0, 0],
    [],
    [
      cape(),
      part("gull", [0, 0, 0], [gull()]),
      shadeCorners(
        part(
          "land",
          [0, 0, 0],
          [hills, ground, ...walls, ...trees].map(facing),
        ),
        { ground: false, reach: 0.8, strength: 0.34, rays: 60 },
      ),
      part("windows", [0, 0, 0], windows),
      part(
        "clouds",
        [0, 0, 0],
        [
          cloud(3, 1.25).move(-16, 5.4, -33),
          cloud(7, 0.95).move(1.5, 7.8, -34),
          cloud(9, 0.7).move(12.5, 6.2, -33),
          cloud(5, 1.05).move(25, 7.6, -33),
          cloud(4, 0.85).move(-27, 7.6, -33),
        ],
      ),
      sailboat(),
    ],
  );
}

/** Flat below, with a few heads, and in one piece. */
export function cloud(seed: number, size: number) {
  const random = randomFrom(seed);
  const side = random() < 0.5 ? -1 : 1;
  const heads: [x: number, r: number][] = [
    [-0.15, 0.8],
    [0.92, 0.6],
    [-1.06, 0.52],
    [1.62, 0.42],
    [-1.62, 0.36],
  ];
  const solid = joined(
    heads.map(([x, r]) => {
      const wide = r * (0.92 + random() * 0.2);
      return blob(
        [side * x, wide * 0.5, (random() - 0.5) * 0.3],
        [wide, wide, wide * 0.9],
      );
    }),
    0.05,
  );
  return facing(
    carve(
      (x, y, z) => Math.max(solid(x, y, z), 0.06 - y),
      [
        [-2.4, -0.3, -1.1],
        [2.4, 1.6, 1.2],
      ],
      0.27,
      seed,
    ),
  )
    .scale(size)
    .paint((_, normal) =>
      normal.y < -0.6
        ? "#eef6f7"
        : mix("#dbe8ea", "#ffffff", normal.y * 0.5 + normal.z * 0.3 + 0.4),
    );
}

/** The boats of this coast, with their three-cornered sail and a lamp. */
function sailboat() {
  // The edge, where the white ends, and the bottom, on one side and the other.
  const ribs = [0, 1, 2, 3, 4].map((i) => {
    const t = i / 4;
    const wide = Math.sin(Math.PI * (0.12 + t * 0.8)) * 0.24;
    const edge = 0.2 + (t - 0.45) ** 2 * 0.5;
    const x = (t - 0.5) * 1.5;
    const half: Point[] = [
      [x, edge, wide],
      [x * 0.98, edge - 0.1, wide * 0.94],
      [x * 0.92, -0.12, wide * 0.5],
    ];
    return [...half, ...half.map(([a, b, c]): Point => [a, b, -c]).reverse()];
  });
  const row = (k: number, inside = false) =>
    ribs.slice(1).map((b, i): Point[] => {
      const a = ribs[i];
      const face = [a[k], a[k + 1], b[k + 1], b[k]];
      return inside ? face.reverse() : face;
    });
  const sail: Point[] = [
    [-0.62, 0.42, 0.03],
    [0.06, 0.5, 0.16],
    [0.42, 1.62, 0],
  ];
  return part(
    "sailboat",
    [0, 0, 0],
    [
      triangles([...row(0), ...row(4)]).paint("#f2efe4", 0.03),
      triangles([...row(1), ...row(2), ...row(3)]).paint("#3f7f8c", 0.04),
      triangles([0, 1, 2, 3, 4].flatMap((k) => row(k, true))).paint(
        "#b98d63",
        0.04,
      ),
      tube(
        [
          [0, 0, 0],
          [0.02, 1.15, 0],
        ],
        [0.022, 0.016],
        5,
        c.woodDark,
      ),
      // The yard that holds the sail.
      tube(
        [
          [-0.66, 0.4, 0.02],
          [0.46, 1.68, 0.02],
        ],
        [0.012],
        4,
        c.wood,
      ),
      triangles([sail, [...sail].reverse()]).paint("#f7eeda", 0.04),
      // And the one of the lamp.
      tube(
        [
          [0.6, 0.1, 0],
          [0.6, 0.64, 0],
        ],
        [0.012],
        4,
        c.woodDark,
      ),
    ],
    [
      part(
        "glassLamp",
        [0.6, 0.62, 0],
        [box([0.09, 0.12, 0.09], "#ffdf96", 0.012)],
      ),
    ],
  );
}

// ---- The cape ---------------------------------------------------------------

/** With the lighthouse. Its lamp is at the point called "beacon". */
function cape() {
  const { shape, solid } = range(
    [
      { seed: 12, size: [6.6, 1.05, 3.8] },
      { seed: 15, size: [2.6, 1.25, 2.2], at: [-0.9, 0.1, -0.1] },
    ],
    { cell: 0.5 },
  );
  const top = heightAt(solid, -0.9, 0) - 0.36;
  const light = lighthouse().slice(1);
  // The stones at the foot of the tower are part of the hill.
  const glass = light.splice(7, 1);
  const trees = [
    [1.1, 0.4, 0.9],
    [1.7, 0.1, 0.72],
    [0.6, -0.8, 0.8],
    [-2.3, 0.1, 0.7],
  ].flatMap(([x, z, size], i) =>
    place(tree(i + 6, size), x, heightAt(solid, x, z), z),
  );
  return part(
    "cape",
    [0, 0, 0],
    [],
    [
      shadeCorners(
        part(
          "land",
          [0, 0, 0],
          [
            facing(shape),
            ...light.map((one) => one.scale(1.35).move(-0.9, top, 0)),
            ...trees,
            rock(3, [1.2, 0.6, 0.9]).move(3.4, -0.1, 1.2),
            rock(11, [0.7, 0.4, 0.6]).move(-2.9, -0.08, 1.5),
          ],
        ),
        { ground: false, reach: 0.8, strength: 0.36, rays: 90 },
      ),
      part(
        "glass",
        [-0.9, top, 0],
        glass.map((one) => one.paint("#ffdf96").scale(1.35)),
      ),
      part("beacon", [-0.9, top + 1.68 * 1.35, 0], []),
    ],
  );
}

// ---- Under the water --------------------------------------------------------

/** Rock with sand and weeds on what looks up, and never black below. */
const reefy =
  (low: string, high: string) => (_: THREE.Vector3, normal: THREE.Vector3) =>
    normal.y > 0.8
      ? mix("#96907a", "#bbaf8b", normal.y * 4 - 3.1)
      : mix(low, high, 0.5 + normal.y * 0.42 - normal.x * 0.16);

/** The shelf where a spot hides. It comes in from the left. */
export function ledge() {
  const solid = worn(
    joined(
      [
        blob([-0.9, 0.02, -0.5], [2.9, 0.66, 1.55]),
        blob([1.5, 0.1, -0.2], [0.75, 0.42, 0.8]),
        blob([-4.4, -0.7, -1.4], [2.5, 2, 1.9]),
        blob([-6.6, 0.8, -2], [2.3, 5, 2.4]),
      ],
      0.9,
    ),
    {
      rough: 0.2,
      size: 0.8,
      seed: 4,
      cuts: [
        // Flat where Pop sits.
        [[0.05, 1, 0.04], 0.5],
      ],
    },
  );
  const high = blob([-6.8, 1.4, -2], [2.6, 4.6, 2.2]);
  const shape = carve(
    (x, y, z) => Math.min(solid(x, y, z), high(x, y, z)),
    [
      [-9, -4.2, -4],
      [3, 5.6, 1.8],
    ],
    0.6,
    4,
  );
  return facing(shape).paint(reefy("#7d7183", "#ab9ca2"), 0.04, 4);
}

/** What closes the view at both sides of the bottom. The one of the right has a
 *  hole to swim through. */
export function reefs() {
  const left = joined(
    [
      blob([-2, 0.5, -1.5], [2.5, 2.6, 1.7]),
      blob([-3.6, 1.6, -2], [1.8, 2.8, 1.6]),
      blob([0.9, 0.1, -0.4], [1.5, 1.1, 1.2]),
      blob([2.7, 0, 0.5], [0.95, 0.5, 0.75]),
    ],
    0.5,
  );
  const right = joined(
    [
      blob([3.2, 0.8, -1.8], [1.7, 3.4, 1.6]),
      blob([-0.9, 0.5, -1.4], [0.95, 2.3, 1]),
      blob([1.1, 2.75, -1.6], [2.3, 0.75, 1.1]),
      blob([-2.4, 0, 0.1], [1.2, 0.7, 0.9]),
      blob([2.6, 0, 0.3], [1.5, 0.8, 0.9]),
    ],
    0.6,
  );
  const make = (solid: Solid, seed: number) =>
    facing(
      carve(
        worn(solid, { rough: 0.24, size: 0.9, seed }),
        [
          [-6, -0.8, -4],
          [5.4, 4.9, 1.9],
        ],
        0.62,
        seed,
      ),
    ).paint(reefy("#776c80", "#a89aa3"), 0.04, seed);
  return { left: make(left, 11), right: make(right, 14) };
}

/** What the ground hides, flat against the glass. It goes from side to side,
 *  with the best in the middle, where a phone also shows it. */
export function buried() {
  const random = randomFrom(4);
  const [bone, shade] = ["#efe6cf", "#cfc0a4"];
  const flat = (points: [number, number][], color: string, thick = 0.03) =>
    slab(points, thick, color);

  const stones = Array.from({ length: 26 }, (_, i) => {
    const x = ((i + 0.5) / 26 - 0.5) * 15.4 + (random() - 0.5) * 0.4;
    const y = -0.28 - ((i * 0.618) % 1) * 1.15;
    const size = 0.05 + random() ** 2 * 0.12;
    return flat(
      disc(size, 5 + (i % 3), 0.62 + random() * 0.3, random() * 3),
      mix("#8a7d80", "#c2b3a0", random()),
    ).move(x, y, 0);
  });

  const skeleton = [
    tube(
      [
        [-0.42, 0, 0],
        [0, 0.03, 0],
        [0.52, 0, 0],
      ],
      [0.024, 0.016],
      4,
      shade,
    ),
    flat(
      [
        [-0.84, -0.03],
        [-0.62, -0.17],
        [-0.4, -0.13],
        [-0.38, 0.12],
        [-0.56, 0.18],
      ],
      bone,
      0.05,
    ),
    flat(disc(0.05, 6), "#5b4650", 0.06).move(-0.6, 0.04, 0.012),
    ...Array.from({ length: 7 }, (_, i) => {
      const long = 0.23 * Math.sin(((i + 1.6) / 8.6) * Math.PI);
      return [-1, 1].map((side) =>
        flat(
          [
            [-0.017, 0],
            [0.017, 0],
            [0.075, long],
            [0.05, long],
          ],
          i % 2 ? bone : shade,
        )
          .scale(1, side, 1)
          .move(-0.28 + i * 0.115, 0.02, 0),
      );
    }).flat(),
    flat(
      [
        [0.48, 0],
        [0.74, 0.2],
        [0.68, 0.01],
        [0.76, -0.17],
      ],
      bone,
    ),
  ];

  /** It grows a bit more with each room. */
  const ammonite = (size: number) =>
    Array.from({ length: 22 }, (_, i) => {
      const corner = (n: number, k: number): [number, number] => {
        const r = 0.05 * 1.115 ** n * k;
        return [Math.cos(n * 0.56) * r, Math.sin(n * 0.56) * r];
      };
      return flat(
        [corner(i, 0.5), corner(i, 1), corner(i + 1, 1), corner(i + 1, 0.5)],
        i % 2 ? "#ecd2ab" : "#c79a79",
        0.03 + i * 0.001,
      ).scale(size, size, 1);
    });

  const scallop = (size: number, color: string) =>
    Array.from({ length: 6 }, (_, i) => {
      const at = (n: number, r: number): [number, number] => [
        Math.sin((n / 6 - 0.5) * 2.5) * r * size,
        Math.cos((n / 6 - 0.5) * 2.5) * r * size,
      ];
      return flat(
        [
          at(i, 0.12),
          at(i, 0.94),
          at(i + 0.5, 1.04),
          at(i + 1, 0.94),
          at(i + 1, 0.12),
        ],
        i % 2 ? color : mix(color, bone, 0.45),
      );
    });

  const turned = (shapes: Shape[], x: number, y: number, turn: number) =>
    shapes.map((shape) => shape.turn(0, 0, turn).move(x, y, 0.012));
  return [
    ...stones,
    ...turned(skeleton, -1.15, -0.72, 9),
    ...turned(ammonite(0.62), 1.45, -0.66, 20),
    ...turned(scallop(0.17, "#d08a72"), 0.42, -0.98, -28),
    ...turned(scallop(0.2, "#c9a184"), -3.65, -0.6, 40),
    ...turned(ammonite(0.42), 4.3, -0.92, 160),
    ...turned(scallop(0.15, "#d08a72"), 5.7, -0.5, 14),
    ...turned(ammonite(0.5), -5.6, -0.86, 80),
  ];
}

/** One that did not get to port. */
export function amphora() {
  const clay = "#c08a68";
  const profile: [y: number, r: number][] = [
    [0, 0.03],
    [0.12, 0.09],
    [0.42, 0.25],
    [0.72, 0.29],
    [0.92, 0.23],
    [1.02, 0.1],
    [1.22, 0.085],
    [1.27, 0.12],
    [1.3, 0.12],
  ];
  return [
    tower(
      profile.map(([y, x]) => ({ y, x })),
      9,
    ).paint((_, normal) => (normal.y > 0.95 ? "#5b4440" : clay), 0.06),
    ...[-1, 1].map((side) =>
      tube(
        [
          [side * 0.08, 1.19, 0],
          [side * 0.24, 1.14, 0],
          [side * 0.25, 0.94, 0],
          [side * 0.2, 0.86, 0],
        ],
        [0.03],
        5,
        mix(clay, "#8f6048", 0.3),
      ),
    ),
  ];
}
