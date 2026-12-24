// The octopus that knows every rock by touch. It goes everywhere with a diving
// mask on its forehead, and has never needed it.
import * as THREE from "three";

import { eye, mouth, onFront, skinAt } from "../face";
import {
  ball,
  mix,
  part,
  slab,
  tower,
  tube,
  type Paint,
  type Point,
  type Shape,
} from "../kit";

const mauve = "#8f78ad";
const light = "#b9a3cf";
const dark = "#705b93";
const under = "#dcc6dc";
const yellow = "#e8b958";
const glass = "#bfe3ec";

export function pop() {
  const paint: Paint = (at, normal) => {
    const speckle =
      Math.abs(Math.sin(at.x * 12.9 + at.y * 78.2 + at.z * 37.7) * 43758.5) % 1;
    if (at.y > 1.05 && speckle < 0.16) return light;
    return mix(mauve, light, 0.95 - at.y * 0.72 + normal.z * 0.18);
  };
  const trunk = tower(
    [
      { y: 0.2, x: 0.44, z: 0.4 },
      { y: 0.3, x: 0.57, z: 0.52 },
      { y: 0.48, x: 0.54, z: 0.51, at: [0, 0.02] },
      { y: 0.7, x: 0.58, z: 0.56, at: [0, 0.04] },
      { y: 0.94, x: 0.7, z: 0.64, at: [0, 0.03] },
      { y: 1.2, x: 0.81, z: 0.73, at: [0, -0.04] },
      { y: 1.48, x: 0.79, z: 0.72, at: [0, -0.12] },
      { y: 1.72, x: 0.6, z: 0.55, at: [0, -0.2] },
      { y: 1.86, x: 0.3, z: 0.28, at: [0, -0.25] },
      { y: 1.89, x: 0.1, z: 0.1, at: [0, -0.26] },
    ],
    12,
    undefined,
    0.5,
  )
    .jitter(0.012, 4)
    .paint(paint, 0.03);

  const eyes = ([-1, 1] as const).map((side) =>
    onFront(
      eye(side, { size: 0.21, skin: dark, lid: 46 }),
      trunk,
      [side * 0.33, 0.98, -0.05],
      0.6,
    ),
  );

  // The mask lies on the forehead, held by a strap around the head.
  const height = (angle: number) =>
    1.4 - 0.09 * (1 - Math.cos((angle * Math.PI) / 180));
  const strap = tube(
    Array.from({ length: 25 }, (_, i): Point => {
      const angle = 15 + (i / 24) * 330;
      const { at, normal } = skinAt(trunk, height(angle), angle);
      return at.addScaledVector(normal, 0.022).toArray();
    }),
    [[0.018, 0.045]],
    4,
    mix(yellow, dark, 0.55),
    [0, 1, 0],
  );
  const rim = (w: number, h: number): [number, number][] => [
    [-w + 0.07, -h],
    [-0.09, -h],
    [0, -h + 0.07],
    [0.09, -h],
    [w - 0.07, -h],
    [w, -h + 0.08],
    [w, h - 0.08],
    [w - 0.08, h],
    [-w + 0.08, h],
    [-w, h - 0.08],
    [-w, -h + 0.08],
  ];
  const lens = (side: number) =>
    slab(
      [
        [-0.09, -0.08],
        [0.09, -0.08],
        [0.115, 0],
        [0.09, 0.08],
        [-0.09, 0.08],
        [-0.115, 0],
      ],
      0.05,
      (at) => (at.x * side * 0.4 + at.y > 0.02 ? "#e4f6f8" : glass),
      0.012,
    ).move(side * 0.145, 0.005, 0.08);
  const mask = onFront(
    part(
      "mask",
      [0, 0, 0],
      [slab(rim(0.33, 0.16), 0.17, yellow, 0.03), lens(-1), lens(1)],
    ),
    trunk,
    [0, 1.41, 0.05],
    0.2,
  );

  /** Suckers on one side of a stretch, turned a little to the front. */
  const suckers = (to: Point, side: number, radii: [number, number]) => {
    const way = new THREE.Vector3(...to);
    const out = new THREE.Vector3(-to[1] * side, to[0] * side, 0)
      .normalize()
      .multiplyScalar(0.72)
      .add(new THREE.Vector3(0, 0, 0.7))
      .normalize();
    return [0.28, 0.76].map((u) => {
      const radius = radii[0] + (radii[1] - radii[0]) * u;
      const cup = tower(
        [
          { y: -0.03, x: radius * 0.46 },
          { y: 0.008, x: radius * 0.34 },
        ],
        6,
        under,
      );
      const turn = new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        out,
      );
      const at = way.clone().multiplyScalar(u).addScaledVector(out, radius);
      return cup.each((point) => point.applyQuaternion(turn).add(at));
    });
  };

  const limb: Paint = (_, normal) =>
    mix(mauve, light, 0.35 + normal.y * 0.35 + normal.z * 0.2);

  // Two arms to say things with. Each stretch turns from the one before it.
  const arm = (side: -1 | 1) => {
    const name = `arm${side < 0 ? "L" : "R"}`;
    const stretches: Point[] = [
      [side * 0.3, -0.05, 0.06],
      [side * 0.24, 0.12, 0.02],
      [side * 0.07, 0.24, 0],
      [side * -0.1, 0.18, 0],
      [side * -0.15, 0.02, 0.01],
    ];
    const widths = [0.15, 0.13, 0.108, 0.086, 0.064, 0.034];
    const hand = part(`hand${side < 0 ? "L" : "R"}`, stretches[4], []);
    return stretches.reduceRight<THREE.Object3D[]>(
      (inner, to, i) => [
        part(
          i ? `${name}${i + 1}` : name,
          i ? stretches[i - 1] : [side * 0.44, 0.58, 0.34],
          [
            tube(
              [[0, 0, 0], [to[0] * 0.5, to[1] * 0.5, to[2] * 0.5], to],
              [widths[i], (widths[i] + widths[i + 1]) / 2, widths[i + 1]],
              8,
              limb,
            ),
            ball(widths[i] * 0.93, 1, limb),
            ...suckers(to, side, [widths[i], widths[i + 1]]),
          ],
          inner,
        ),
      ],
      [hand],
    )[0];
  };

  // And six to walk with, which bend like a knee and roll up at the tip.
  const legs = ([-1, 1] as const).flatMap((side) =>
    [0, 1, 2].flatMap((i) => {
      const id = `${side < 0 ? "L" : "R"}${i + 1}`;
      const turn = [60, -12, -62][i];
      const long = [0.92, 1.08, 0.94][i];
      const [c, s] = [
        Math.cos((turn * Math.PI) / 180) * side,
        Math.sin((turn * Math.PI) / 180),
      ];
      /** From how far out and how high, to a point. */
      const at = (out: number, y: number): Point => [
        out * long * c,
        y,
        out * long * s,
      ];
      const hip: Point = [c * 0.4, 0.3, s * 0.36];
      const knee = at(0.32, 0.05);
      const foot = at(0.34, -0.25);
      const tip: Point[] = [
        [0, 0, 0],
        at(0.17, -0.12),
        foot,
        at(0.5, -0.27),
        at(0.6, -0.23),
        at(0.625, -0.14),
        at(0.56, -0.09),
      ];
      const thigh = tube(
        [[0, 0, 0], [knee[0] * 0.5, knee[1] + 0.02, knee[2] * 0.5], knee],
        [0.18, 0.165, 0.135],
        8,
        limb,
      );
      const shin: Shape[] = [
        tube(tip, [0.135, 0.12, 0.1, 0.078, 0.058, 0.044, 0.026], 8, limb),
        ball(0.126, 1, limb),
      ];
      return [
        part(`thigh${id}`, hip, [thigh], [part(`shin${id}`, knee, shin)]),
        part(`foot${id}`, add(hip, add(knee, foot)), []),
      ];
    }),
  );
  const hips = legs
    .filter(({ name }) => name.startsWith("thigh"))
    .map(({ name, position }) =>
      part(name.replace("thigh", "hip"), position.toArray(), []),
    );

  const octopus = part(
    "pop",
    [0, 0, 0],
    [],
    [
      ...legs,
      part(
        "body",
        [0, 0, 0],
        [trunk],
        [
          ...hips,
          ...eyes,
          mouth(trunk, { at: 0.72, width: 0.32, height: 0.25, smile: 0.055 }),
          part("strap", [0, 0, 0], [strap]),
          mask,
          arm(-1),
          arm(1),
        ],
      ),
    ],
  );
  // Its arms are already halfway up.
  octopus.userData.lift = 0.24;
  return octopus;
}

const add = (a: Point, b: Point): Point => [
  a[0] + b[0],
  a[1] + b[1],
  a[2] + b[2],
];
