// The otter that knows every bend of the river. It never leaves the oar, nor
// takes off the life jacket.
import * as THREE from "three";

import { arc, ball2, disc, eye, frontOf, openMouth } from "../face";
import {
  fin,
  mix,
  part,
  slab,
  tower,
  tube,
  type Paint,
  type Point,
} from "../kit";

const INK = "#1d2a33";
const brown = "#8a6248";
const deep = "#6b4937";
const cream = "#ead9bf";
const vest = "#dd7a52";
const vestDark = "#c2623f";

export function remo() {
  const paint: Paint = (at, normal) => {
    if (at.y > 0.3 && at.y < 1.12 && normal.z > 0.35 && Math.abs(at.x) < 0.34)
      return cream;
    return mix(deep, brown, at.y * 0.6 + 0.2);
  };
  const trunk = tower(
    [
      { y: 0.0, x: 0.42, z: 0.38 },
      { y: 0.1, x: 0.56, z: 0.5 },
      { y: 0.42, x: 0.58, z: 0.5 },
      { y: 0.8, x: 0.5, z: 0.43 },
      { y: 1.08, x: 0.42, z: 0.36 },
      { y: 1.22, x: 0.36, z: 0.32, at: [0, 0.02] },
    ],
    12,
    undefined,
    0.5,
  )
    .jitter(0.012, 4)
    .paint(paint, 0.035);

  const skull = tower(
    [
      { y: 1.12, x: 0.28, z: 0.26, at: [0, 0.04] },
      { y: 1.22, x: 0.48, z: 0.42, at: [0, 0.06] },
      { y: 1.42, x: 0.58, z: 0.48, at: [0, 0.05] },
      { y: 1.64, x: 0.55, z: 0.46, at: [0, 0.03] },
      { y: 1.8, x: 0.4, z: 0.34, at: [0, 0.01] },
      { y: 1.87, x: 0.18, z: 0.15 },
    ],
    12,
    undefined,
    0.5,
  )
    .jitter(0.012, 6)
    .paint(
      (at) =>
        at.y < 1.3 && at.z > 0.1 ? cream : mix(deep, brown, at.y - 0.85),
      0.035,
    );
  // The muzzle, wide and pale.
  const muzzle = tower(
    [
      { y: 1.2, x: 0.2, z: 0.14, at: [0, 0.46] },
      { y: 1.27, x: 0.31, z: 0.2, at: [0, 0.47] },
      { y: 1.4, x: 0.31, z: 0.2, at: [0, 0.46] },
      { y: 1.49, x: 0.18, z: 0.14, at: [0, 0.43] },
    ],
    10,
    cream,
    0.5,
  )
    .jitter(0.008, 9)
    .paint(cream, 0.025);
  const face = trunkAndHead([skull, muzzle]);

  const place = (
    object: THREE.Object3D,
    x: number,
    y: number,
    out = 0,
    front = 0.5,
  ) => {
    const { at, normal } = frontOf(face, x, y);
    object.position.copy(at).addScaledVector(normal, out);
    const look = normal.lerp(new THREE.Vector3(0, 0, 1), front).normalize();
    object.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), look);
    return object;
  };
  const eyes = ([-1, 1] as const).map((side) =>
    place(
      eye(side, { size: 0.12, skin: deep, lid: 0.12, pupil: 0.66 }),
      side * 0.3,
      1.56,
      0,
      0.55,
    ),
  );
  const nose = fin(
    [
      [-0.1, 0.045],
      [0.1, 0.045],
      [0.075, -0.03],
      [0, -0.075],
      [-0.075, -0.03],
    ],
    0.11,
    INK,
  ).move(0, 1.46, 0.64);
  const ears = [-1, 1].flatMap((side) =>
    [
      slab(disc(0.13, 8), 0.1, deep),
      slab(disc(0.075, 7), 0.04, mix(cream, brown, 0.35)).move(0, 0, 0.055),
    ].map((shape) => shape.move(side * 0.46, 1.7, 0.02)),
  );
  const chin = 0.665;
  const mouths = [
    part("mouthOpen", [0, 1.27, chin - 0.01], openMouth(0.28, 0.17)),
    part("mouthSmile", [0, 1.33, chin + 0.005], [arc(0.24, 0.06, 0.018, INK)]),
    part("mouthSad", [0, 1.28, chin + 0.005], [arc(0.2, -0.05, 0.018, INK)]),
    part(
      "mouthO",
      [0, 1.29, chin],
      [slab(disc(0.06, 8, 1.15), 0.04, "#5b2333")],
    ),
  ];
  const whiskers = [-1, 1].flatMap((side) =>
    [0, 1].map((i) =>
      tube(
        [
          [0, 0, 0],
          [side * 0.3, 0.05 - i * 0.07, -0.02],
        ],
        [0.012, 0.004],
        4,
        "#f7efe0",
      ).move(side * 0.27, 1.38 - i * 0.07, 0.56),
    ),
  );

  const jacket = tower(
    [
      { y: 0.44, x: 0.63, z: 0.55 },
      { y: 0.5, x: 0.66, z: 0.58 },
      { y: 0.82, x: 0.6, z: 0.53 },
      { y: 1.04, x: 0.5, z: 0.45 },
      { y: 1.08, x: 0.42, z: 0.37 },
    ],
    12,
    undefined,
    0.5,
  );
  // Open at the front.
  const open = jacket.copy();
  open.points = [];
  open.colors = [];
  for (let i = 0; i < jacket.points.length; i += 3) {
    const [a, b, c] = jacket.points.slice(i, i + 3);
    const x = Math.abs(a.x + b.x + c.x) / 3;
    const z = (a.z + b.z + c.z) / 3;
    if (z > 0.2 && x < 0.13) continue;
    open.points.push(a, b, c);
  }
  open.paint((at) => (at.y < 0.52 ? vestDark : vest), 0.04);
  const straps = [0.6, 0.86].map((y) =>
    tube(
      [-0.34, -0.17, 0, 0.17, 0.34].map((x): Point => [
        x,
        y,
        frontOf(jacket, x, y).at.z + 0.012,
      ]),
      [[0.035, 0.014]],
      4,
      "#f1e2c4",
      [0, 0, 1],
    ),
  );

  const arm = (side: -1 | 1) => {
    const to: Point = [side * 0.24, -0.34, 0.16];
    const group = part(
      `arm${side < 0 ? "L" : "R"}`,
      [side * 0.47, 0.98, 0.08],
      [
        tube(
          [[0, 0.03, 0], [side * 0.16, -0.17, 0.05], to],
          [0.135, 0.115, 0.1],
          8,
          brown,
        ),
        ball2(0.125, deep).move(to[0], to[1] - 0.03, to[2] + 0.02),
      ],
      [part(`hand${side < 0 ? "L" : "R"}`, to, [])],
    );
    return group;
  };
  const foot = (side: -1 | 1) =>
    part(
      `leg${side < 0 ? "L" : "R"}`,
      [side * 0.3, 0.07, 0.34],
      [
        tower(
          [
            { y: -0.07, x: 0.17, z: 0.24, at: [0, 0.06] },
            { y: 0.0, x: 0.18, z: 0.25, at: [0, 0.06] },
            { y: 0.08, x: 0.12, z: 0.16, at: [0, 0] },
          ],
          8,
          deep,
          0.5,
        ),
      ],
    );
  const tail = part(
    "tail",
    [0, 0.16, -0.36],
    [
      tube(
        [
          [0, 0.02, 0.1],
          [0.14, -0.04, -0.3],
          [0.42, -0.06, -0.52],
        ],
        [
          [0.27, 0.2],
          [0.21, 0.14],
          [0.17, 0.1],
        ],
        8,
        deep,
        [0, 1, 0],
      ),
    ],
    [
      part(
        "tail2",
        [0.4, -0.06, -0.5],
        [
          tube(
            [
              [0, 0, 0],
              [0.26, 0.05, -0.02],
              [0.44, 0.2, 0.08],
            ],
            [
              [0.17, 0.1],
              [0.13, 0.08],
              [0.05, 0.04],
            ],
            8,
            deep,
            [0, 1, 0],
          ),
        ],
      ),
    ],
  );

  return part(
    "remo",
    [0, 0, 0],
    [],
    [
      foot(-1),
      foot(1),
      part(
        "body",
        [0, 0, 0],
        [trunk, open, ...straps],
        [
          arm(-1),
          arm(1),
          tail,
          part(
            "head",
            [0, 1.16, 0],
            [],
            [
              part(
                "skull",
                [0, -1.16, 0],
                [skull, ...ears],
                [
                  ...eyes,
                  part("muzzle", [0, 0, 0], [muzzle, nose, ...whiskers]),
                  ...mouths,
                ],
              ),
            ],
          ),
        ],
      ),
    ],
  );
}

function trunkAndHead(shapes: ReturnType<typeof tower>[]) {
  const all = shapes[0].copy();
  shapes.slice(1).forEach((shape) => all.add(shape.copy()));
  return all;
}
