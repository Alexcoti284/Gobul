// The life under the water, ours from nose to tail. Every fish looks to the
// left, is two units long and has its nose at -1: the shader that bends it
// counts on that (lib/landing/shaders.ts).
import * as THREE from "three";

import { disc } from "./face";
import {
  fin,
  mix,
  part,
  randomFrom,
  Shape,
  skin,
  slab,
  triangles,
  tube,
  type Color,
  type Point,
} from "./kit";

type Outline = [x: number, y: number][];
/** From the nose: where, how high, how low and half its width. */
type Station = [x: number, top: number, bottom: number, wide: number];
/** The colour of a scale: along the body from 0 to 1, and which row it is in,
 *  from the back to the belly. */
type Skin = (along: number, row: number, normal: THREE.Vector3) => Color;

/** The height at some point of the body, to put things on it. */
const between = (stations: Station[], x: number, n: 1 | 2 | 3) => {
  const i = Math.max(
    1,
    stations.findIndex(([at]) => at >= x),
  );
  const [a, b] = [stations[i - 1], stations[i]];
  return a[n] + ((b[n] - a[n]) * (x - a[0])) / (b[0] - a[0] || 1);
};

/** Rows of scales over some rings. The levels go from the back, 1, to the belly,
 *  -1, and where they stop, it is flat. */
function body(
  stations: Station[],
  levels: number[],
  paint: Skin,
  flat: Color = "#7c3f45",
) {
  const sides = [1, -1].map((side) =>
    stations.map(([x, top, bottom, wide]) =>
      levels.map(
        (level) =>
          new THREE.Vector3(
            x,
            (top + bottom) / 2 + ((top - bottom) / 2) * level,
            side * wide * Math.sqrt(1 - level * level) ** 0.8,
          ),
      ),
    ),
  );
  const shape = new Shape();
  const colors: Color[] = [];
  const add = (
    corners: THREE.Vector3[],
    outside: THREE.Vector3,
    color: (normal: THREE.Vector3) => Color,
  ) => {
    // The shorter diagonal, and always looking out.
    const [a, b, c, d] = corners;
    const faces =
      a.distanceTo(c) < b.distanceTo(d)
        ? [
            [a, b, c],
            [a, c, d],
          ]
        : [
            [a, b, d],
            [b, c, d],
          ];
    const normal = faces
      .map((face) => new THREE.Triangle(...(face as Triple)))
      .reduce(
        (sum, face) =>
          sum.addScaledVector(
            face.getNormal(new THREE.Vector3()),
            face.getArea(),
          ),
        new THREE.Vector3(),
      );
    const isOut = normal.dot(outside) > 0;
    normal.normalize().multiplyScalar(isOut ? 1 : -1);
    for (const face of faces) {
      const [p, q, r] = face;
      if (new THREE.Triangle(p, q, r).getArea() < 1e-6) continue;
      shape.points.push(
        ...(isOut ? [p, q, r] : [q, p, r]).map((n) => n.clone()),
      );
      colors.push(color(normal));
    }
  };
  sides.forEach((rings, k) => {
    const out = new THREE.Vector3(0, 0, k ? -1 : 1);
    for (let i = 1; i < rings.length; i++)
      for (let row = 1; row < levels.length; row++) {
        const [a, b] = [rings[i - 1], rings[i]];
        const middle = (levels[row - 1] + levels[row]) / 2;
        add(
          [a[row - 1], a[row], b[row], b[row - 1]],
          out.clone().setY(middle * 0.6),
          (normal) => paint((a[0].x + b[0].x + 2) / 4, row - 1, normal),
        );
      }
  });
  // The ends, and the flat sides above and below.
  const [left, right] = sides;
  for (const [i, way] of [
    [0, -1],
    [stations.length - 1, 1],
  ])
    for (let row = 1; row < levels.length; row++)
      add(
        [left[i][row - 1], left[i][row], right[i][row], right[i][row - 1]],
        new THREE.Vector3(way, 0, 0),
        (normal) => (way < 0 ? flat : paint(1, row - 1, normal)),
      );
  for (const [row, way] of [
    [0, 1],
    [levels.length - 1, -1],
  ])
    if (Math.abs(levels[row]) < 1)
      for (let i = 1; i < stations.length; i++)
        add(
          [left[i - 1][row], left[i][row], right[i][row], right[i - 1][row]],
          new THREE.Vector3(0, way, 0),
          () => flat,
        );
  let i = 0;
  return shape.paint(() => colors[i++], 0.03);
}
type Triple = [THREE.Vector3, THREE.Vector3, THREE.Vector3];

/** Two flat buttons on each side, enough from far away. */
const dots = ([x, y, z]: Point, size: number, iris: Color = "#f1ead2") =>
  [-1, 1].flatMap((side) =>
    [
      triangles([disc(size, 7).map(([a, b]): Point => [a, b, 0])], iris),
      triangles(
        [disc(size * 0.56, 6).map(([a, b]): Point => [a, b, 0.008])],
        "#16232c",
      ),
    ].map((shape) =>
      shape
        .scale(1, 1, side)
        .turn(0, side * -16)
        .move(x, y, side * z),
    ),
  );

/** On both sides. The look of a fish is in its big round eyes. */
const eyes = ([x, y, z]: Point, size: number, iris: Color = "#f1ead2") =>
  [-1, 1].flatMap((side) =>
    [
      slab(disc(size, 8), size * 0.5, iris, size * 0.16),
      slab(disc(size * 0.56, 6), size * 0.3, "#16232c").move(0, 0, size * 0.24),
    ].map((shape) => shape.turn(0, side > 0 ? 0 : 180, 0).move(x, y, side * z)),
  );

/** A pair of fins that open from the body, one on each side. */
const pair = (
  outline: Outline,
  [x, y, z]: Point,
  [open, down]: [open: number, down: number],
  color: Color,
) =>
  [-1, 1].map((side) =>
    fin(outline, 0.02, color)
      .turn(0, 0, down)
      .turn(0, side * -open, 0)
      .move(x, y, side * z),
  );

const flat = (outline: Outline, color: Color, middle?: [number, number]) =>
  fin(outline, 0.045, color, middle);

// ---- Schools ----------------------------------------------------------------

/** Small and silver. They go by the dozen. */
export function sardine() {
  const stations: Station[] = [
    [-1, 0.03, -0.05, 0.02],
    [-0.8, 0.13, -0.14, 0.08],
    [-0.4, 0.2, -0.23, 0.12],
    [0.1, 0.17, -0.2, 0.1],
    [0.5, 0.08, -0.1, 0.05],
    [0.72, 0.04, -0.045, 0.02],
  ];
  return new Shape().add(
    body(
      stations,
      [1, 0.45, 0.1, -0.5, -1],
      (_, row) => ["#41748a", "#8fb9c0", "#eef1e8", "#dfe6e0"][row],
    ),
    flat(
      [
        [0.66, 0],
        [1, 0.26],
        [0.86, 0],
        [1, -0.26],
      ],
      "#5d8b99",
      [0.8, 0],
    ),
    flat(
      [
        [-0.12, 0.16],
        [0.02, 0.32],
        [0.22, 0.12],
      ],
      "#5d8b99",
    ),
    ...dots([-0.8, 0.02, 0.082], 0.055),
  );
}

/** Blue and barred on its back, and always in a hurry. */
export function mackerel() {
  const stations: Station[] = [
    [-1, 0.02, -0.04, 0.02],
    [-0.82, 0.1, -0.12, 0.08],
    [-0.5, 0.18, -0.19, 0.13],
    [-0.3, 0.2, -0.21, 0.14],
    [-0.1, 0.2, -0.2, 0.135],
    [0.1, 0.17, -0.18, 0.12],
    [0.3, 0.13, -0.14, 0.09],
    [0.5, 0.08, -0.09, 0.055],
    [0.76, 0.03, -0.03, 0.02],
  ];
  return new Shape().add(
    body(stations, [1, 0.62, 0.22, -0.25, -1], (along, row) => {
      // Bars that end at different heights.
      const bar = Math.round(along * 10) % 2;
      if (row < 2) return bar && !(row && along > 0.6) ? "#2c5f73" : "#569a9d";
      return ["#b9d6d2", "#eff1e6"][row - 2];
    }),
    flat(
      [
        [0.72, 0],
        [1, 0.3],
        [0.85, 0],
        [1, -0.3],
      ],
      "#3e7283",
      [0.81, 0],
    ),
    flat(
      [
        [-0.42, 0.17],
        [-0.34, 0.36],
        [-0.16, 0.17],
      ],
      "#4b8190",
    ),
    ...[0.2, 0.33, 0.46].flatMap((x) => [
      flat(
        [
          [x, between(stations, x, 1) - 0.02],
          [x + 0.09, between(stations, x, 1) + 0.05],
          [x + 0.07, between(stations, x + 0.07, 1) - 0.02],
        ],
        "#4b8190",
      ),
      flat(
        [
          [x, between(stations, x, 2) + 0.02],
          [x + 0.09, between(stations, x, 2) - 0.05],
          [x + 0.07, between(stations, x + 0.07, 2) + 0.02],
        ],
        "#8fb3b5",
      ),
    ]),
    ...dots([-0.8, 0.01, 0.088], 0.052),
  );
}

/** Oval, with gold lines from head to tail. */
export function salema() {
  const stations: Station[] = [
    [-1, 0.03, -0.06, 0.03],
    [-0.84, 0.17, -0.17, 0.1],
    [-0.55, 0.32, -0.29, 0.15],
    [-0.15, 0.37, -0.35, 0.16],
    [0.25, 0.28, -0.28, 0.12],
    [0.52, 0.13, -0.15, 0.06],
    [0.7, 0.07, -0.08, 0.03],
  ];
  return new Shape().add(
    body(
      stations,
      [1, 0.62, 0.48, 0.24, 0.1, -0.14, -0.28, -0.52, -0.64, -1],
      (_, row) => (row % 2 ? "#dcae4f" : row ? "#dfe8de" : "#6d9a9a"),
    ),
    flat(
      [
        [0.64, 0],
        [1, 0.32],
        [0.83, 0],
        [1, -0.32],
      ],
      "#7fa3a3",
      [0.79, 0],
    ),
    flat(
      [
        [-0.5, 0.3],
        [-0.3, 0.5],
        [0.2, 0.42],
        [0.42, 0.18],
      ],
      "#7fa3a3",
      [0, 0.32],
    ),
    flat(
      [
        [0.08, -0.3],
        [0.26, -0.44],
        [0.44, -0.18],
      ],
      "#93b3b0",
    ),
    ...pair(
      [
        [0, 0.06],
        [0.3, 0.02],
        [0.26, -0.1],
        [0, -0.05],
      ],
      [-0.5, -0.06, 0.13],
      [28, -14],
      "#b7cdc7",
    ),
    ...dots([-0.79, 0.06, 0.122], 0.066, "#f0c75c"),
  );
}

/** Round, slow and with its fins up and down. It has no tail to speak of. */
export function sunfish() {
  const stations: Station[] = [
    [-1, 0.06, -0.1, 0.05],
    [-0.88, 0.25, -0.27, 0.13],
    [-0.55, 0.5, -0.5, 0.2],
    [-0.1, 0.64, -0.64, 0.22],
    [0.35, 0.58, -0.58, 0.17],
    [0.62, 0.48, -0.48, 0.08],
    [0.72, 0.42, -0.42, 0.04],
  ];
  const wing: Outline = [
    [0.1, 0.5],
    [0.36, 1.18],
    [0.52, 1.24],
    [0.62, 0.44],
  ];
  return new Shape().add(
    body(
      stations,
      [1, 0.6, 0.15, -0.35, -1],
      (along, row) =>
        [mix("#5d7d8b", "#7d9aa3", along), "#86a2a9", "#a9bfbf", "#d3dad3"][
          row
        ],
    ),
    // The skirt that it has instead of a tail.
    flat(
      [
        [0.66, 0.43],
        [0.86, 0.3],
        [0.92, 0.1],
        [0.88, -0.1],
        [0.92, -0.26],
        [0.8, -0.4],
        [0.66, -0.43],
      ],
      "#5f7f8c",
      [0.76, 0],
    ),
    flat(wing, "#55747f", [0.4, 0.8]),
    flat(
      wing.map(([x, y]) => [x, -y]),
      "#64838d",
      [0.4, -0.8],
    ),
    ...pair(
      [
        [0, 0.08],
        [0.22, 0.12],
        [0.26, -0.02],
        [0, -0.08],
      ],
      [-0.34, 0, 0.2],
      [36, 0],
      "#64838d",
    ),
    ...eyes([-0.72, 0.13, 0.17], 0.075, "#f4efdc"),
  );
}

// ---- The ones that come for the bait ----------------------------------------

type Biter = {
  stations: Station[];
  /** The corner of the mouth is in one of them, at one of the levels. */
  corner: number;
  levels: number[];
  lips: number;
  paint: Skin;
  fins: Shape[];
};

/** Its jaw is part of the same mesh, which goes from closed to open. The fins of
 *  the sides are apart, to move them. */
function biter(
  name: string,
  { stations, corner, levels, lips, paint, fins }: Biter,
  side: { outline: Outline; at: Point; color: Color },
) {
  const head = stations.slice(0, corner + 1);
  const fixed = new Shape().add(
    body(stations.slice(corner), levels, paint),
    body(head, levels.slice(0, lips + 1), paint),
    ...fins,
  );
  const jaw = body(head, levels.slice(lips), (along, row, normal) =>
    mix(paint(along, row + lips, normal), "#8b8f8a", 0.22),
  );
  // It turns around the corner of the mouth, and the nose goes up a bit too.
  const [x, top, bottom] = stations[corner];
  const y = (top + bottom) / 2 + ((top - bottom) / 2) * levels[lips];
  const turn = (shape: Shape, angle: number) =>
    shape.copy().each((point) => {
      if (point.x > x) return;
      const [a, b] = [point.x - x, point.y - y];
      point.x = x + a * Math.cos(angle) - b * Math.sin(angle);
      point.y = y + a * Math.sin(angle) + b * Math.cos(angle);
    });
  const group = part(name, [0, 0, 0], [fixed, jaw]);
  const mesh = group.children[0] as THREE.Mesh<THREE.BufferGeometry>;
  const open = new Shape().add(turn(fixed, -0.16), turn(jaw, 0.6));
  mesh.geometry.morphAttributes.position = [
    open.geometry().getAttribute("position"),
  ];
  mesh.updateMorphTargets();
  for (const [key, way] of [
    ["finR", -1],
    ["finL", 1],
  ] as const) {
    const [a, b, wide] = side.at;
    group.add(
      part(key, [a, b, wide * way], [fin(side.outline, 0.02, side.color)]),
    );
  }
  return group;
}

/** The one that goes for lures. */
export const bass = () => {
  const stations: Station[] = [
    [-1, 0.03, -0.1, 0.05],
    [-0.86, 0.1, -0.16, 0.11],
    [-0.66, 0.19, -0.22, 0.16],
    [-0.4, 0.28, -0.27, 0.19],
    [-0.08, 0.3, -0.28, 0.18],
    [0.24, 0.23, -0.22, 0.13],
    [0.5, 0.13, -0.13, 0.07],
    [0.74, 0.09, -0.09, 0.03],
  ];
  return biter(
    "bass",
    {
      stations,
      corner: 2,
      levels: [1, 0.55, 0.18, -0.28, -0.72, -1],
      lips: 3,
      paint: (along, row) =>
        [
          mix("#3f6672", "#5b8587", along),
          mix("#64878d", "#7b9c9c", along),
          "#b3c6c0",
          "#e9e9dc",
          "#f6f3e8",
        ][row],
      fins: [
        flat(
          [
            [0.68, 0],
            [0.98, 0.33],
            [0.88, 0],
            [0.98, -0.33],
          ],
          "#4d7480",
          [0.82, 0],
        ),
        // Spiny first, soft later.
        flat(
          [
            [-0.4, 0.26],
            [-0.32, 0.5],
            [-0.2, 0.44],
            [-0.08, 0.42],
            [0.04, 0.26],
          ],
          "#557d88",
          [-0.2, 0.3],
        ),
        flat(
          [
            [0.12, 0.24],
            [0.2, 0.42],
            [0.4, 0.3],
            [0.42, 0.14],
          ],
          "#557d88",
          [0.28, 0.22],
        ),
        flat(
          [
            [0.14, -0.23],
            [0.24, -0.42],
            [0.4, -0.3],
            [0.42, -0.14],
          ],
          "#8aa5a4",
          [0.3, -0.24],
        ),
        ...pair(
          [
            [0, 0],
            [0.12, -0.2],
            [0.24, -0.18],
            [0.2, 0],
          ],
          [-0.4, -0.23, 0.07],
          [14, 0],
          "#a9bcb5",
        ),
        ...eyes([-0.76, 0.045, 0.125], 0.062, "#f3e3a6"),
      ],
    },
    {
      outline: [
        [0, 0.055],
        [0.26, 0.05],
        [0.34, -0.06],
        [0.22, -0.13],
        [0, -0.05],
      ],
      at: [-0.4, -0.08, 0.17],
      color: "#8fabaa",
    },
  );
};

/** The one that goes for worms, with gold between its eyes. */
export const bream = () => {
  const stations: Station[] = [
    [-1, 0, -0.12, 0.06],
    [-0.9, 0.14, -0.19, 0.11],
    [-0.76, 0.28, -0.26, 0.155],
    [-0.62, 0.38, -0.31, 0.18],
    [-0.42, 0.46, -0.36, 0.2],
    [-0.06, 0.45, -0.38, 0.19],
    [0.26, 0.31, -0.29, 0.14],
    [0.5, 0.15, -0.15, 0.07],
    [0.68, 0.09, -0.09, 0.03],
  ];
  return biter(
    "bream",
    {
      stations,
      corner: 2,
      levels: [1, 0.62, 0.2, -0.32, -0.7, -1],
      lips: 3,
      paint: (along, row) => {
        if (row < 2 && along > 0.07 && along < 0.16) return "#e3b04b";
        return [
          mix("#5d7f8c", "#7d9ea3", along),
          "#9fb9bb",
          "#cbd9d2",
          "#e8e8db",
          "#f7f3e6",
        ][row];
      },
      fins: [
        flat(
          [
            [0.62, 0],
            [0.96, 0.36],
            [0.84, 0],
            [0.96, -0.36],
          ],
          "#67858f",
          [0.78, 0],
        ),
        flat(
          [
            [-0.44, 0.43],
            [-0.34, 0.66],
            [-0.1, 0.63],
            [0.16, 0.52],
            [0.4, 0.34],
            [0.4, 0.18],
          ],
          "#6f909a",
          [-0.02, 0.44],
        ),
        flat(
          [
            [0.06, -0.33],
            [0.16, -0.5],
            [0.38, -0.34],
            [0.4, -0.18],
          ],
          "#9db4b3",
          [0.24, -0.32],
        ),
        ...pair(
          [
            [0, 0],
            [0.1, -0.22],
            [0.24, -0.2],
            [0.2, 0],
          ],
          [-0.42, -0.32, 0.07],
          [14, 0],
          "#b5c5bf",
        ),
        ...eyes([-0.68, 0.1, 0.162], 0.078, "#f3e3a6"),
      ],
    },
    {
      outline: [
        [0, 0.06],
        [0.28, 0.03],
        [0.44, -0.1],
        [0.22, -0.13],
        [0, -0.05],
      ],
      at: [-0.42, -0.08, 0.185],
      color: "#a3b9b7",
    },
  );
};

// ---- And the others ---------------------------------------------------------

/** It flies over the sand. Its wings are what moves, so they have joints. */
export function ray() {
  const random = randomFrom(3);
  // Where the front and the back of the wing are, and how thick, by how far
  // from the middle.
  const spans: [z: number, front: number, back: number, thick: number][] = [
    [0, -1, 0.5, 0.14],
    [0.22, -0.74, 0.5, 0.12],
    [0.48, -0.46, 0.42, 0.07],
    [0.76, -0.2, 0.32, 0.035],
    [1.04, 0.06, 0.24, 0.008],
  ];
  const wings = [...spans.slice(1).reverse(), ...spans].map(
    ([z, front, back, thick], i) => ({
      z: i < spans.length - 1 ? -z : z,
      front,
      back,
      thick,
    }),
  );
  const chord = [0, 0.3, 0.62, 1];
  const sheet = (up: 1 | -1) =>
    wings.map(({ z, front, back, thick }) =>
      chord.map((t): Point => [
        front + (back - front) * t,
        (t === 0 || t === 1 ? 0 : 1) * thick * (up > 0 ? 1 : -0.45),
        z,
      ]),
    );
  const faces = ([1, -1] as const).flatMap((up) => {
    const grid = sheet(up);
    return grid.slice(1).flatMap((row, i) =>
      row.slice(1).flatMap((_, k): Point[][] => {
        const [a, b, c, d] = [grid[i][k], grid[i][k + 1], row[k + 1], row[k]];
        const halves =
          z(a) + z(c) < 0
            ? [
                [a, c, b],
                [a, d, c],
              ]
            : [
                [a, d, b],
                [b, d, c],
              ];
        return up > 0 ? halves : halves.map((face) => [...face].reverse());
      }),
    );
  });
  function z(point: Point) {
    return point[2];
  }
  return new Shape().add(
    triangles(faces).paint((_, normal) =>
      normal.y > 0
        ? random() < 0.18
          ? "#c9b489"
          : mix("#6f6a58", "#93896c", random())
        : "#ece6d6",
    ),
    tube(
      [
        [0.42, 0.02, 0],
        [0.8, 0.03, 0],
        [1.5, 0, 0],
      ],
      [0.05, 0.03, 0.008],
      5,
      "#7b725c",
    ),
    ...[-1, 1].map((side) =>
      slab(disc(0.036, 6), 0.05, "#1c2830", 0.01)
        .turn(-80, 0, 0)
        .move(-0.52, 0.128, side * 0.11),
    ),
  );
}

/** A bell with its arms, around zero. It shines by itself at night. */
export function jellyfish() {
  const sides = 9;
  const rings: [y: number, r: number][] = [
    [-0.06, 0.4],
    [-0.02, 0.5],
    [0.14, 0.47],
    [0.32, 0.33],
    [0.42, 0.14],
    [0.44, 0.01],
  ];
  const bell = skin(
    rings.map(([y, r]) =>
      Array.from({ length: sides }, (_, i) => {
        const turn = (i / sides) * Math.PI * 2;
        return new THREE.Vector3(Math.cos(turn) * r, y, Math.sin(turn) * r);
      }),
    ),
  ).paint((at) => mix("#b9739b", "#efc0cf", at.y * 1.9 + 0.25), 0.07);
  const ribbon = (turn: number, r: number, long: number, wide: number) => {
    const steps = 6;
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    const faces: Point[][] = [];
    const edge = (i: number, side: number): Point => {
      const w = wide * (1 - (i / steps) ** 2) * side;
      return [c * r - s * w, -0.04 - (i / steps) * long, s * r + c * w];
    };
    for (let i = 0; i < steps; i++) {
      const [a, b, d, e] = [
        edge(i, -1),
        edge(i, 1),
        edge(i + 1, 1),
        edge(i + 1, -1),
      ];
      faces.push([a, b, d], [d, b, a]);
      if (i < steps - 1) faces.push([a, d, e], [e, d, a]);
    }
    return triangles(faces);
  };
  return new Shape().add(
    bell,
    ...Array.from({ length: 4 }, (_, i) =>
      ribbon((i / 4) * Math.PI * 2 + 0.4, 0.1, 0.95, 0.07).paint(
        "#dba3bd",
        0.06,
        i,
      ),
    ),
    ...Array.from({ length: 6 }, (_, i) =>
      ribbon((i / 6) * Math.PI * 2, 0.42, 1.25, 0.018).paint("#c98aac"),
    ),
  );
}

/** Two wings and little more: it is always far. It looks to the left. */
export function gull() {
  const wing = (side: 1 | -1) =>
    [
      [
        [-0.1, 0.02, 0.05],
        [0.14, 0.02, 0.05],
        [0.02, 0.06, 0.45],
        [-0.12, 0.05, 0.45],
      ],
      [
        [-0.12, 0.05, 0.45],
        [0.02, 0.06, 0.45],
        [0.14, 0, 0.98],
      ],
    ].map((face) => face.map(([x, y, z]): Point => [x, y, z * side]));
  const both = [...wing(1), ...wing(-1)];
  return new Shape().add(
    triangles([...both, ...both.map((face) => [...face].reverse())]).paint(
      (at) => (Math.abs(at.z) > 0.6 ? "#5d6d78" : "#dfe6e6"),
      0.03,
    ),
    body(
      [
        [-0.34, 0.035, -0.03, 0.02],
        [-0.22, 0.07, -0.04, 0.05],
        [0, 0.07, -0.07, 0.07],
        [0.26, 0.03, -0.01, 0.03],
        [0.42, 0.02, 0, 0.06],
      ],
      [1, 0, -1],
      (along) => (along < 0.37 ? "#e2a44c" : "#f7f7f1"),
      "#f7f7f1",
    ),
  );
}
