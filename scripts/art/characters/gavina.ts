// The gull that brings the news, and takes the bait. White and grey like the
// yellow-legged gulls of the coast, with a bag for the messages.
import * as THREE from "three";

import { eye, frontOf } from "../face";
import {
  box,
  fin,
  mix,
  part,
  slab,
  tower,
  tube,
  type Paint,
  type Point,
} from "../kit";

const white = "#f3f5f1";
const shadow = "#d5dfe2";
const grey = "#8fa6b3";
const dark = "#33475a";
const yellow = "#eab54e";
const orange = "#d98f3c";
const red = "#d9604c";

export function gavina() {
  const paint: Paint = (at, normal) => {
    if (at.z < -0.16 && at.y < 1.02) return grey;
    return mix(shadow, white, (at.y - 0.3) * 1.1 + normal.z * 0.3);
  };
  const trunk = tower(
    [
      { y: 0.3, x: 0.2, z: 0.18, at: [0, 0.02] },
      { y: 0.36, x: 0.42, z: 0.38, at: [0, 0.02] },
      { y: 0.6, x: 0.6, z: 0.56, at: [0, 0.04] },
      { y: 0.9, x: 0.62, z: 0.58, at: [0, 0.04] },
      { y: 1.18, x: 0.5, z: 0.48 },
      // The neck, barely narrower than the head.
      { y: 1.4, x: 0.43, z: 0.42, at: [0, 0.01] },
      { y: 1.62, x: 0.5, z: 0.49, at: [0, 0.04] },
      { y: 1.88, x: 0.5, z: 0.5, at: [0, 0.04] },
      { y: 2.1, x: 0.37, z: 0.37, at: [0, 0.01] },
      { y: 2.2, x: 0.16, z: 0.16 },
    ],
    12,
    undefined,
    0.5,
  )
    .jitter(0.014, 8)
    .paint(paint, 0.025);

  const place = (
    object: THREE.Object3D,
    x: number,
    y: number,
    out = 0,
    face = 0.5,
  ) => {
    const { at, normal } = frontOf(trunk, x, y);
    object.position.copy(at).addScaledVector(normal, out);
    const look = normal.lerp(new THREE.Vector3(0, 0, 1), face).normalize();
    object.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), look);
    return object;
  };
  const eyes = ([-1, 1] as const).map((side) =>
    place(
      eye(side, {
        size: 0.135,
        skin: "#cfdadf",
        lid: 0.36,
        pupil: 0.5,
        iris: "#f0c663",
      }),
      side * 0.27,
      1.84,
      0,
      0.45,
    ),
  );

  // Long, hooked, and with the red spot of the adults.
  const upper = tube(
    [
      [0, 0, -0.12],
      [0, 0.015, 0.14],
      [0, 0, 0.36],
      [0, -0.06, 0.5],
      [0, -0.16, 0.54],
    ],
    [
      [0.15, 0.1],
      [0.13, 0.09],
      [0.095, 0.075],
      [0.06, 0.055],
      [0.015, 0.02],
    ],
    7,
    (at) => (at.z > 0.4 ? orange : yellow),
    [0, 1, 0],
  );
  const lower = tube(
    [
      [0, 0, -0.1],
      [0, -0.01, 0.14],
      [0, 0, 0.36],
    ],
    [
      [0.12, 0.05],
      [0.1, 0.05],
      [0.03, 0.02],
    ],
    7,
    (at) => (at.z > 0.18 ? red : orange),
    [0, 1, 0],
  );
  const beak = part(
    "beak",
    [0, 1.68, 0.5],
    [upper],
    [part("jaw", [0, -0.09, -0.02], [lower])],
  );

  // A wing: the arm, and the feathers at the tip.
  const wing = (side: -1 | 1) => {
    const shape = fin(
      [
        [0, 0.16],
        [0.26, 0.2],
        [0.56, 0.12],
        [0.86, -0.02],
        [1.02, -0.16],
        [0.78, -0.2],
        [0.7, -0.29],
        [0.52, -0.28],
        [0.42, -0.36],
        [0.22, -0.32],
        [0, -0.18],
      ],
      0.17,
      (at) => (at.x > 0.62 ? dark : at.y < -0.17 ? white : grey),
      [0.3, -0.03],
    );
    if (side < 0) shape.scale(-1, 1, 1);
    const group = part(
      `arm${side < 0 ? "L" : "R"}`,
      [side * 0.52, 1.14, 0],
      [shape],
    );
    group.rotation.set(0.08, side * 0.12, side * -1.28);
    return group;
  };

  const leg = (side: -1 | 1) =>
    part(
      `leg${side < 0 ? "L" : "R"}`,
      [side * 0.2, 0.36, 0.04],
      [
        tube(
          [
            [0, 0.02, 0],
            [0, -0.33, 0],
          ],
          [0.045, 0.036],
          6,
          orange,
        ),
        // A webbed foot.
        slab(
          [
            [-0.05, -0.07],
            [0.05, -0.07],
            [0.17, 0.2],
            [0.06, 0.17],
            [0, 0.25],
            [-0.06, 0.17],
            [-0.17, 0.2],
          ],
          0.05,
          yellow,
        )
          .turn(90)
          .scale(1, -1, 1)
          .move(0, -0.335, 0),
      ],
    );

  const tail = part(
    "tail",
    [0, 0.56, -0.46],
    [
      fin(
        [
          [-0.17, 0.1],
          [0.17, 0.1],
          [0.2, -0.3],
          [0.07, -0.4],
          [-0.07, -0.4],
          [-0.2, -0.3],
        ],
        0.12,
        (at) => (at.y < -0.16 ? dark : white),
      ).turn(48),
    ],
  );

  // The strap crosses the chest, and the bag hangs at one side.
  const strapAt = (angle: number): Point => {
    const y = 0.86 + 0.42 * Math.sin(angle + 0.5);
    const r = 0.67 - Math.max(0, y - 0.95) * 0.32;
    return [Math.cos(angle) * r, y, Math.sin(angle) * r * 0.94 + 0.03];
  };
  const bag = part(
    "bag",
    [0, 0, 0],
    [
      tube(
        Array.from({ length: 17 }, (_, i) =>
          strapAt((i / 16) * Math.PI * 2 + 0.9),
        ),
        [[0.05, 0.022]],
        4,
        "#a8553f",
        [0, 1, 0],
      ),
      box([0.4, 0.34, 0.16], "#cf6d53", 0.035)
        .turn(0, 62, 4)
        .move(0.66, 0.42, 0.24),
      box([0.42, 0.17, 0.18], "#b85a44", 0.03)
        .turn(0, 62, 4)
        .move(0.665, 0.6, 0.24),
      box([0.08, 0.07, 0.04], "#f0cf83", 0.012)
        .turn(0, 62, 4)
        .move(0.75, 0.57, 0.29),
    ],
  );

  const crest = [
    fin(
      [
        [-0.03, 0],
        [0.05, 0],
        [0.12, 0.2],
      ],
      0.05,
      white,
    ).move(0, 2.17, 0),
    fin(
      [
        [-0.05, 0],
        [0.03, 0],
        [-0.03, 0.17],
      ],
      0.05,
      white,
    ).move(0, 2.17, 0),
  ];

  return part(
    "gavina",
    [0, 0, 0],
    [],
    [
      leg(-1),
      leg(1),
      part(
        "body",
        [0, 0, 0],
        [trunk, ...crest],
        [...eyes, beak, wing(-1), wing(1), tail, bag],
      ),
    ],
  );
}
