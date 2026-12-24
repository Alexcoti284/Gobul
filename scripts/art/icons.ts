// The things of the app in small: each one stands on zero and is about two
// units tall.
import * as THREE from "three";

import type { IconName } from "@/data/icons";
import { disc, heart as heartShape } from "./face";
import { hats } from "./hats";
import {
  ball,
  box,
  fin,
  mix,
  Shape,
  slab,
  tower,
  tube,
  type Color,
  type Point,
} from "./kit";
import {
  kingfishModel,
  lureModel,
  rodModel,
  troutModel,
  wormModel,
} from "./models";
import { boat, chest as chestRig, float as floatShapes, letter } from "./props";

export const colors = {
  teal: "#3fa7ac",
  tealDark: "#2b7f88",
  blue: "#4d82a0",
  navy: "#2c4a63",
  coral: "#dd7259",
  coralDark: "#b8533f",
  gold: "#e8b958",
  goldDark: "#c08f38",
  cream: "#f5f2e6",
  steel: "#8ba1ad",
  steelDark: "#5d7584",
  wood: "#b98a5e",
  woodDark: "#8f6545",
};
const c = colors;

/** A drawing with some depth, and its edges cut. */
const cut = (
  outline: [number, number][],
  depth: number,
  paint: Color,
  bevel = 0.05,
) => slab(outline, depth, paint, bevel);

const wheel = (radius: number, width: number, paint: Color, sides = 12) =>
  cut(disc(radius, sides), width, paint, Math.min(0.05, width * 0.25));

/** The beacon of the streak. Its light can be off. */
export function lighthouse(lit = true): Shape[] {
  const glass = lit ? "#ffd772" : "#7d929e";
  const [white, red] = lit ? [c.cream, c.coral] : ["#dfe6e7", "#a9b7bd"];
  const levels = 6;
  const bands = Array.from({ length: levels }, (_, i) => {
    const [a, b] = [i / levels, (i + 1) / levels];
    const r = (t: number) => 0.44 - t * 0.15;
    return tower(
      [
        { y: 0.2 + a * 1.25, x: r(a) },
        { y: 0.2 + b * 1.25, x: r(b) },
      ],
      10,
      i % 2 ? red : white,
      0.5,
    );
  });
  return [
    ball(0.5, 1)
      .scale(1.4, 0.5, 1.2)
      .jitter(0.06, 4)
      .move(0, 0.12, 0)
      .each((point) => {
        point.y = Math.max(0, point.y);
      })
      .paint((_, normal) => mix("#6f7f8a", "#9fb0b6", normal.y), 0.06),
    ...bands,
    tower(
      [
        { y: 1.45, x: 0.4 },
        { y: 1.53, x: 0.42 },
      ],
      10,
      lit ? c.navy : c.steelDark,
      0.5,
    ),
    tower(
      [
        { y: 1.53, x: 0.22 },
        { y: 1.84, x: 0.22 },
      ],
      8,
      glass,
      0.5,
    ),
    tower(
      [
        { y: 1.82, x: 0.32 },
        { y: 1.88, x: 0.32 },
        { y: 2.1, x: 0.04 },
      ],
      10,
      lit ? c.coralDark : "#8d9da5",
      0.5,
    ),
    box([0.2, 0.3, 0.06], c.navy, 0.02).move(0, 0.24, 0.42),
  ];
}

export function cup(metal: Color = c.gold, dark: Color = c.goldDark): Shape[] {
  const handle = (side: number) =>
    tube(
      [
        [side * 0.5, 1.72, 0],
        [side * 0.88, 1.7, 0],
        [side * 0.86, 1.3, 0],
        [side * 0.42, 1.06, 0],
      ],
      [0.075],
      6,
      dark,
    );
  return [
    box([0.95, 0.3, 0.8], c.navy, 0.05),
    tower(
      [
        { y: 0.3, x: 0.34 },
        { y: 0.42, x: 0.14 },
        { y: 0.72, x: 0.12 },
        { y: 0.86, x: 0.34 },
        { y: 1.2, x: 0.56 },
        { y: 1.9, x: 0.64 },
        { y: 1.94, x: 0.56 },
        { y: 1.6, x: 0.44 },
      ],
      10,
      undefined,
      0.5,
    ).paint((at) => (at.y < 0.8 ? dark : metal), 0.08),
    handle(-1),
    handle(1),
    fin(
      disc(0.2, 10).map(([x, y], i): [number, number] =>
        i % 2 ? [x * 0.5, y * 0.5] : [x, y],
      ),
      0.08,
      c.cream,
    ).move(0, 1.42, 0.6),
  ];
}

export const medal = (metal: Color, dark: Color): Shape[] => [
  cut(
    [
      [-0.42, 2.05],
      [-0.06, 2.05],
      [0.14, 1.2],
      [-0.16, 1.2],
    ],
    0.08,
    c.teal,
    0.02,
  ),
  cut(
    [
      [0.42, 2.05],
      [0.06, 2.05],
      [-0.14, 1.2],
      [0.16, 1.2],
    ],
    0.08,
    c.tealDark,
    0.02,
  ).move(0, 0, -0.04),
  wheel(0.66, 0.2, dark, 12).move(0, 0.68, 0),
  wheel(0.52, 0.12, metal, 12).move(0, 0.68, 0.09),
  fin(
    disc(0.3, 10, 1, 2.5).map(([x, y], i): [number, number] =>
      i % 2 ? [x * 0.5, y * 0.5] : [x, y],
    ),
    0.12,
    c.cream,
  ).move(0, 0.68, 0.16),
];

const person = (
  x: number,
  z: number,
  color: Color,
  dark: Color,
  size: number,
) =>
  [
    tower(
      [
        { y: 0, x: 0.46, z: 0.36 },
        { y: 0.12, x: 0.52, z: 0.4 },
        { y: 0.72, x: 0.38, z: 0.3 },
        { y: 0.94, x: 0.18, z: 0.16 },
      ],
      8,
      undefined,
      0.5,
    ).paint((at) => (at.y < 0.2 ? dark : color), 0.05),
    ball(0.34, 1, "#efc7a2").move(0, 1.2, 0),
    tower(
      [
        { y: 1.34, x: 0.44, z: 0.42 },
        { y: 1.39, x: 0.44, z: 0.42 },
        { y: 1.4, x: 0.29, z: 0.28 },
        { y: 1.64, x: 0.22, z: 0.21 },
      ],
      8,
      dark,
      0.5,
    ),
  ].map((shape) => shape.scale(size).move(x, 0, z));

function gearWheel(): Shape[] {
  const teeth = 8;
  const outline = Array.from(
    { length: teeth * 4 },
    (_, i): [number, number] => {
      const angle = ((i + 0.5) / (teeth * 4)) * Math.PI * 2;
      const r = i % 4 < 2 ? 0.98 : 0.74;
      return [Math.cos(angle) * r, Math.sin(angle) * r];
    },
  );
  return [
    cut(outline, 0.36, c.steel, 0.06),
    wheel(0.5, 0.42, c.steelDark, 12),
    wheel(0.24, 0.5, c.cream, 8),
  ].map((shape) => shape.move(0, 1, 0));
}

function calendar(): Shape[] {
  const cells = [0, 1, 2].flatMap((x) =>
    [0, 1].map((y) =>
      box(
        [0.3, 0.26, 0.05],
        x === 1 && y === 0 ? c.coral : "#c9d8db",
        0.015,
      ).move(-0.45 + x * 0.45, 0.26 + y * 0.42, 0.2),
    ),
  );
  return [
    box([1.7, 1.75, 0.3], c.cream, 0.06),
    box([1.76, 0.5, 0.36], c.teal, 0.06).move(0, 1.32, 0),
    ...[-0.45, 0.45].map((x) =>
      box([0.14, 0.4, 0.14], c.navy, 0.03).move(x, 1.62, 0.06),
    ),
    ...cells,
  ];
}

function reel(): Shape[] {
  return [
    box([0.5, 0.12, 0.3], c.steelDark, 0.03).move(-0.35, 1.8, 0),
    tube(
      [
        [-0.35, 1.82, 0],
        [-0.3, 1.2, 0],
        [-0.15, 0.9, 0],
      ],
      [[0.09, 0.07]],
      6,
      c.steelDark,
    ),
    wheel(0.46, 0.4, c.navy, 10).turn(0, 60).move(-0.12, 0.86, 0),
    wheel(0.56, 0.16, c.teal, 12).turn(0, 90).move(0.2, 0.86, 0),
    wheel(0.42, 0.4, c.cream, 12).turn(0, 90).move(0.46, 0.86, 0),
    wheel(0.56, 0.12, c.teal, 12).turn(0, 90).move(0.7, 0.86, 0),
    wheel(0.2, 0.14, c.gold, 8).turn(0, 90).move(0.82, 0.86, 0),
    tube(
      [
        [-0.24, 0.86, 0.3],
        [-0.24, 0.86, 0.62],
        [-0.34, 0.42, 0.7],
      ],
      [0.075],
      6,
      c.steel,
      [1, 0, 0],
    ),
    ball(0.19, 0, c.coral).move(-0.36, 0.34, 0.72),
  ];
}

const spool = (): Shape[] => [
  tower(
    [
      { y: 0, x: 0.82 },
      { y: 0.16, x: 0.82 },
      { y: 0.2, x: 0.74 },
    ],
    12,
    c.coral,
    0.5,
  ),
  tower(
    [
      { y: 0.2, x: 0.6 },
      { y: 0.7, x: 0.66 },
      { y: 1.2, x: 0.6 },
    ],
    12,
    undefined,
    0.5,
  ).paint((at) => (Math.round(at.y * 9) % 2 ? "#bfe0de" : "#e4f3ef"), 0.04),
  tower(
    [
      { y: 1.2, x: 0.74 },
      { y: 1.24, x: 0.82 },
      { y: 1.4, x: 0.82 },
    ],
    12,
    c.coral,
    0.5,
  ),
  tower(
    [
      { y: 1.4, x: 0.24 },
      { y: 1.42, x: 0.24 },
    ],
    8,
    c.navy,
    0.5,
  ),
  tube(
    [
      [0.6, 0.7, 0.3],
      [0.95, 0.5, 0.4],
      [1.0, 0.1, 0.5],
      [1.25, 0.03, 0.7],
    ],
    [0.03],
    4,
    "#d5ece8",
  ),
];

const hook = (): Shape[] => {
  const path: Point[] = [
    [0.1, 1.75, 0],
    [0.1, 0.7, 0],
    [0.02, 0.36, 0],
    [-0.24, 0.16, 0],
    [-0.54, 0.28, 0],
    [-0.62, 0.6, 0],
  ];
  return [
    tube(path, [0.085, 0.085, 0.09, 0.09, 0.08, 0.05], 7, c.steel),
    fin(
      [
        [-0.7, 0.55],
        [-0.4, 0.5],
        [-0.62, 0.95],
      ],
      0.14,
      c.steel,
    ),
    tube(
      disc(0.15, 8)
        .concat([disc(0.15, 8)[0]])
        .map(([x, y]): Point => [x + 0.1, y + 1.88, 0]),
      [0.05],
      5,
      c.steelDark,
    ),
    tube(
      [
        [0.12, 1.98, 0],
        [0.4, 2.2, 0],
        [0.9, 2.1, 0],
      ],
      [0.035],
      4,
      "#e4f3ef",
    ),
    ...[0.2, 0.42].map((x) =>
      ball(0.09, 0, c.coral).move(x, 2.03 + x * 0.35, 0.02),
    ),
  ];
};

const ruler = (): Shape[] =>
  [
    box([2.3, 0.62, 0.14], c.gold, 0.04),
    ...Array.from({ length: 9 }, (_, i) =>
      box([0.05, i % 4 ? 0.18 : 0.32, 0.03], c.navy, 0.008).move(
        -0.96 + i * 0.24,
        0.6 - (i % 4 ? 0.18 : 0.32),
        0.08,
      ),
    ),
  ].map((shape) => shape.move(0, -0.31, 0).turn(0, 0, 32).move(0, 1, 0));

const camera = (): Shape[] => [
  box([1.9, 1.2, 0.6], c.navy, 0.1).move(0, 0.3, 0),
  box([1.92, 0.42, 0.62], c.teal, 0.06).move(0, 0.62, 0),
  box([0.62, 0.26, 0.44], c.navy, 0.06).move(0, 1.46, 0),
  wheel(0.52, 0.3, c.cream, 12).move(0, 0.86, 0.36),
  wheel(0.4, 0.34, c.navy, 12).move(0, 0.86, 0.4),
  wheel(0.24, 0.38, "#9fd6da", 10).move(0, 0.86, 0.42),
  box([0.26, 0.14, 0.05], c.gold, 0.02).move(0.68, 1.16, 0.32),
  box([0.3, 0.12, 0.26], c.coral, 0.03).move(-0.62, 1.48, 0),
];

/** The one that hangs, with the fish on its hook. */
const scale = (): Shape[] => [
  tube(
    disc(0.16, 8)
      .concat([disc(0.16, 8)[0]])
      .map(([x, y]): Point => [x, y + 2.02, 0]),
    [0.05],
    5,
    c.steelDark,
  ),
  wheel(0.66, 0.34, c.coral, 12).move(0, 1.3, 0),
  wheel(0.52, 0.4, c.cream, 12).move(0, 1.3, 0),
  cut(
    [
      [-0.05, 0],
      [0.05, 0],
      [0, 0.4],
    ],
    0.05,
    c.navy,
    0.01,
  )
    .turn(0, 0, -48)
    .move(0, 1.3, 0.22),
  wheel(0.08, 0.06, c.navy, 8).move(0, 1.3, 0.24),
  tube(
    [
      [0, 0.66, 0],
      [0, 0.42, 0],
      [0.12, 0.26, 0],
      [0.02, 0.1, 0],
      [-0.14, 0.16, 0],
    ],
    [0.055],
    6,
    c.steel,
  ),
];

export const pin = (): Shape[] => [
  tower(
    [
      { y: 0.05, x: 0.03 },
      { y: 0.62, x: 0.36 },
      { y: 1.12, x: 0.68 },
      { y: 1.5, x: 0.74 },
      { y: 1.86, x: 0.56 },
      { y: 2.02, x: 0.2 },
    ],
    10,
    undefined,
    0.5,
  ).paint((at) => mix(c.coralDark, c.coral, at.y * 0.8), 0.06),
  cut(disc(0.35, 12), 0.2, c.cream, 0.03).move(0, 1.38, 0.63),
];

const book = (): Shape[] => {
  const fish: [number, number][] = [
    [-0.44, 0],
    [-0.2, 0.2],
    [0.14, 0.18],
    [0.32, 0.03],
    [0.52, 0.2],
    [0.52, -0.2],
    [0.32, -0.03],
    [0.14, -0.18],
    [-0.2, -0.2],
  ];
  return [
    box([1.5, 2.0, 0.12], c.tealDark, 0.03).move(0, 0, -0.24),
    box([1.38, 1.86, 0.4], c.cream, 0.02).move(0.04, 0.07, 0),
    box([0.18, 2.0, 0.56], c.tealDark, 0.05).move(-0.72, 0, 0),
    box([1.5, 2.0, 0.12], c.teal, 0.03).move(0, 0, 0.24),
    fin(fish, 0.16, c.cream).move(0.06, 1.12, 0.32),
    box([0.8, 0.09, 0.03], c.gold, 0.01).move(0.06, 0.52, 0.31),
    cut(
      [
        [0.42, 0],
        [0.62, 0],
        [0.62, -0.42],
        [0.52, -0.32],
        [0.42, -0.42],
      ],
      0.05,
      c.coral,
      0.01,
    ).move(0, 0.06, 0.1),
  ];
};

const sail = (): Shape[] => {
  const hull = tower(
    [
      { y: 0, x: 0.5, z: 0.18 },
      { y: 0.2, x: 0.82, z: 0.36 },
      { y: 0.46, x: 1.06, z: 0.44 },
      { y: 0.52, x: 1.0, z: 0.38 },
    ],
    10,
  ).paint(
    (at) => (at.y > 0.44 ? c.wood : at.y > 0.24 ? c.cream : c.coral),
    0.05,
  );
  return [
    hull,
    tube(
      [
        [0, 0.4, 0],
        [0, 2.15, 0],
      ],
      [0.05],
      6,
      c.woodDark,
    ),
    fin(
      [
        [0.1, 0.72],
        [1.0, 0.76],
        [0.72, 1.36],
        [0.1, 2.08],
      ],
      0.12,
      c.cream,
    ),
    fin(
      [
        [-0.1, 0.76],
        [-0.78, 0.78],
        [-0.1, 1.86],
      ],
      0.1,
      c.teal,
    ),
  ];
};

export const tackle = (): Shape[] => [
  box([2.0, 0.86, 1.1], c.teal, 0.08),
  box([2.08, 0.14, 1.18], c.tealDark, 0.04).move(0, 0.8, 0),
  box([1.96, 0.46, 1.06], c.coral, 0.1, [0.86, 0.72]).move(0, 0.92, 0),
  tube(
    [
      [-0.42, 1.36, 0],
      [-0.36, 1.66, 0],
      [0.36, 1.66, 0],
      [0.42, 1.36, 0],
    ],
    [0.08],
    6,
    c.navy,
  ),
  ...[-0.55, 0.55].map((x) =>
    box([0.24, 0.34, 0.1], c.gold, 0.03).move(x, 0.68, 0.6),
  ),
];

export const house = (): Shape[] => [
  box([1.6, 1.0, 1.25], c.cream, 0.04),
  slab(
    [
      [-1.08, 0],
      [1.08, 0],
      [0, 0.98],
    ],
    1.5,
    c.coral,
    0.04,
  )
    .move(0, 0.96, 0)
    .paint(
      (_, normal) =>
        Math.abs(normal.z) > 0.7
          ? c.coral
          : mix(c.coralDark, c.coral, normal.x * -0.5 + 0.5),
      0.05,
    ),
  box([0.26, 0.6, 0.26], c.steelDark, 0.03).move(0.5, 1.34, -0.2),
  box([0.42, 0.72, 0.08], c.teal, 0.02).move(-0.3, 0, 0.62),
  box([0.4, 0.38, 0.06], "#ffd772", 0.02).move(0.38, 0.38, 0.63),
];

const bars = (): Shape[] => [
  box([2.1, 0.14, 0.9], c.navy, 0.03),
  box([0.46, 0.7, 0.5], c.gold, 0.05).move(-0.62, 0.14, 0),
  box([0.46, 1.18, 0.5], c.coral, 0.05).move(0, 0.14, 0),
  box([0.46, 1.76, 0.5], c.teal, 0.05).move(0.62, 0.14, 0),
];

const sun = (): Shape[] => {
  const rays = Array.from({ length: 8 }, (_, i) =>
    fin(
      [
        [-0.17, 0.78],
        [0.17, 0.78],
        [0, 1.16],
      ],
      0.18,
      c.goldDark,
    ).turn(0, 0, i * 45),
  );
  return [
    ball(0.7, 1, "#f3c75c").jitter(0.03, 2).paint("#f3c75c", 0.07),
    ...rays,
  ].map((shape) => shape.move(0, 1, 0));
};

const crescent = (color: Color): Shape[] => {
  const outer = Array.from({ length: 9 }, (_, i): [number, number] => {
    const angle = Math.PI * (0.34 + (i / 8) * 1.32);
    return [Math.cos(angle) * 0.95, Math.sin(angle) * 0.95];
  });
  const [start, end] = [outer[0], outer[8]];
  const inner = Array.from({ length: 6 }, (_, i): [number, number] => {
    const t = (i + 1) / 7;
    const y = end[1] + (start[1] - end[1]) * t;
    const x = end[0] + (start[0] - end[0]) * t - Math.sin(t * Math.PI) * 0.72;
    return [x, y];
  });
  return [
    slab([...outer, ...inner], 0.4, color, 0.08)
      .turn(0, 0, -14)
      .move(0.24, 1, 0),
  ];
};

/** Half by day, half by night. */
const half = (): Shape[] => [
  ball(0.92, 1)
    .jitter(0.02, 2)
    .turn(0, 0, 18)
    .paint((at) => (at.x < 0.02 ? "#f3c75c" : c.navy), 0.07)
    .move(0, 1, 0),
];

export const placed = (
  shapes: Shape[] | Shape,
  x: number,
  y: number,
  z: number,
  size = 1,
) =>
  (Array.isArray(shapes) ? shapes : [shapes]).map((shape) =>
    shape.scale(size).move(x, y, z),
  );

/** The shapes of something that was built with parts. */
export function flatten(object: THREE.Object3D) {
  object.updateMatrixWorld(true);
  const shape = new Shape();
  object.traverseVisible((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    const position = node.geometry.getAttribute("position");
    const color = node.geometry.getAttribute("color");
    for (let i = 0; i < position.count; i++) {
      shape.points.push(
        new THREE.Vector3()
          .fromBufferAttribute(position, i)
          .applyMatrix4(node.matrixWorld),
      );
      if (i % 3 === 0)
        shape.colors.push(new THREE.Color().fromBufferAttribute(color, i));
    }
  });
  return shape;
}

function closedChest() {
  const rig = chestRig();
  for (const name of ["pearls", "glow"])
    rig.getObjectByName(name)!.visible = false;
  return flatten(rig);
}

export const icons: Record<IconName, () => Shape[] | Promise<Shape[]>> = {
  home: house,
  bestiary: book,
  trips: sail,
  spots: pin,
  gear: tackle,
  stats: bars,
  ranking: () => cup(),
  people: () => [
    ...person(-0.5, -0.2, c.teal, c.tealDark, 1.05),
    ...person(0.5, 0.2, c.coral, c.coralDark, 0.95),
  ],
  settings: gearWheel,
  profile: () => placed(hats.felt(), 0, 0.2, 0, 1.75),
  calendar,
  rod: async () => [
    (await rodModel())
      .scale(2.6, 2.7, 2.6)
      .turn(0, 200)
      .turn(0, 0, -36)
      .move(-0.75, 0, 0),
  ],
  reel,
  line: spool,
  lure: async () => [
    (await lureModel()).scale(1.95).turn(0, 0, 38).move(-0.6, 1.8, 0),
  ],
  leader: hook,
  heart: () => [heartShape(0.98, "#e5705c").move(0, 1, 0)],
  float: () => placed(floatShapes(), 0, 0.86, 0, 6.2),
  sun,
  moon: () => crescent("#a9c4d6"),
  auto: half,
  chest: () => placed(closedChest(), 0, 0, 0, 1.35),
  streak: () => lighthouse(),
  streakOff: () => lighthouse(false),
  measure: ruler,
  camera,
  scale,
  catch: async () => [
    (await kingfishModel()).scale(1.2, 1.6, 1.4).turn(0, 0, -32).move(0, 1, 0),
  ],
  bait: async () => [(await wormModel()).scale(1.9).move(0, 0.9, 0)],
  released: async () => [
    (await troutModel()).scale(1.2, 1.4, 1.3).turn(0, 0, -36).move(0, 1, 0),
  ],
  letter: () => placed(letter(), 0, 1, 0, 3.4),
  boat: () => placed(boat(), 0, 0, 0, 0.62).map((shape) => shape.turn(14, 34)),
  gold: () => medal(c.gold, c.goldDark),
  silver: () => medal("#c3d0d6", "#8fa1ab"),
  bronze: () => medal("#cf9264", "#a56b45"),
};
