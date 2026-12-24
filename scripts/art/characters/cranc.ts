// The crab that guards the chests. It wears their key and trusts nobody.

import { arc, disc, eye, frontOf, openMouth } from "../face";
import { fin, mix, part, slab, tower, tube, type Paint } from "../kit";

const INK = "#2a2230";
const coral = "#d9674f";
const light = "#ec8d70";
const deep = "#b34a3c";
const under = "#f3d9bb";
const gold = "#e8b958";

export function cranc() {
  const paint: Paint = (at, normal) =>
    at.y < 0.56 && normal.y < 0.25
      ? mix(under, light, at.y - 0.2)
      : mix(coral, light, normal.y * 0.9 - 0.15);
  const trunk = tower(
    [
      { y: 0.26, x: 0.5, z: 0.34 },
      { y: 0.34, x: 0.76, z: 0.5, at: [0, 0.01] },
      { y: 0.58, x: 1.02, z: 0.64, at: [0, 0.01], square: 0.1 },
      { y: 0.72, x: 1.06, z: 0.66, square: 0.15 },
      { y: 0.94, x: 0.88, z: 0.54, at: [0, -0.03] },
      { y: 1.08, x: 0.52, z: 0.32, at: [0, -0.05] },
      { y: 1.12, x: 0.2, z: 0.12, at: [0, -0.06] },
    ],
    12,
    undefined,
    0.5,
  )
    .jitter(0.02, 5)
    .paint(paint, 0.04);
  // Bumps on the edge of the shell.
  const spikes = [-1, 1].flatMap((side) =>
    [0, 1, 2].map((i) =>
      tower(
        [
          { y: 0, x: 0.08, z: 0.07 },
          { y: 0.13, x: 0.01, z: 0.01 },
        ],
        5,
        light,
      )
        .turn(0, 0, side * -(38 + i * 14))
        .move(side * (0.62 + i * 0.16), 1.0 - i * 0.12, 0.08),
    ),
  );

  const eyes = ([-1, 1] as const).map((side) => {
    const stalk = part(
      `stalk${side < 0 ? "L" : "R"}`,
      [side * 0.27, 1.0, 0.16],
      [
        tube(
          [
            [0, -0.05, 0],
            [side * 0.03, 0.2, 0.02],
          ],
          [0.075, 0.06],
          7,
          coral,
        ),
      ],
      [
        part(
          "bulb",
          [side * 0.035, 0.31, 0.03],
          [
            tower(
              [
                { y: -0.16, x: 0.08 },
                { y: -0.09, x: 0.155 },
                { y: 0.07, x: 0.16 },
                { y: 0.16, x: 0.08 },
              ],
              9,
              coral,
              0.5,
            ),
          ],
          [
            (() => {
              const group = eye(side, {
                size: 0.145,
                skin: deep,
                lid: 0.36,
                pupil: 0.56,
              });
              group.position.set(0, 0, 0.13);
              return group;
            })(),
          ],
        ),
      ],
    );
    return stalk;
  });

  // It hangs from the small claw.
  const key = part(
    "key",
    [0.0, 0.3, 0.16],
    [
      slab(ring(0.085, 0.045), 0.05, gold).move(0, -0.06, 0),
      slab(
        [
          [-0.024, 0],
          [0.024, 0],
          [0.024, -0.26],
          [-0.024, -0.26],
        ],
        0.05,
        gold,
      ).move(0, -0.13, 0),
      slab(
        [
          [0, 0],
          [0.1, 0],
          [0.1, -0.045],
          [0, -0.045],
        ],
        0.05,
        gold,
      ).move(0, -0.34, 0),
      slab(
        [
          [0, 0],
          [0.075, 0],
          [0.075, -0.04],
          [0, -0.04],
        ],
        0.05,
        gold,
      ).move(0, -0.26, 0),
    ],
  );

  // Two fingers that open and close. The right one is the big one.
  const claw = (side: -1 | 1) => {
    const size = side > 0 ? 1.2 : 0.95;
    const name = side < 0 ? "L" : "R";
    const fixed = fin(
      [
        [-0.2, 0.02],
        [-0.27, 0.24],
        [-0.22, 0.48],
        [-0.04, 0.68],
        [0.02, 0.5],
        [0.0, 0.32],
        [0.16, 0.2],
        [0.17, 0.02],
        [0, -0.08],
      ],
      0.3,
      (at) => mix(coral, light, at.y * 1.3),
      [-0.06, 0.16],
    );
    const finger = fin(
      [
        [-0.03, -0.03],
        [0.12, -0.02],
        [0.19, 0.16],
        [0.13, 0.36],
        [-0.02, 0.46],
        [0.03, 0.26],
      ],
      0.2,
      (at) => mix(coral, light, at.y * 1.6),
      [0.08, 0.14],
    );
    const hand = part(
      `claw${name}`,
      [side * 0.34, 0.16, 0.1],
      [fixed.scale(size)],
      [
        part(
          `finger${name}`,
          [0.1 * size, 0.2 * size, 0],
          [finger.scale(size)],
        ),
        ...(side < 0 ? [key] : []),
      ],
    );
    if (side < 0) hand.scale.x = -1;
    return part(
      `arm${name}`,
      [side * 0.88, 0.62, 0.3],
      [
        tube(
          [
            [0, 0, 0],
            [side * 0.22, 0.0, 0.06],
            [side * 0.34, 0.16, 0.1],
          ],
          [0.12, 0.13, 0.1],
          7,
          deep,
        ),
      ],
      [hand],
    );
  };

  const legs = ([-1, 1] as const).flatMap((side) =>
    [0, 1, 2].map((i) => {
      const reach = 0.42 - i * 0.04;
      const back = 0.18 - i * 0.26;
      return part(
        `leg${side < 0 ? "L" : "R"}${i + 1}`,
        [side * (0.74 - i * 0.05), 0.42, back],
        [
          tube(
            [
              [0, 0, 0],
              [side * reach * 0.6, 0.14, back * 0.4],
              [side * reach, -0.18, back * 0.7],
              [side * (reach + 0.05), -0.41, back * 0.8],
            ],
            [0.085, 0.08, 0.058, 0.02],
            6,
            (at) => mix(deep, coral, at.y * 2 + 0.6),
          ),
        ],
      );
    }),
  );

  const chin = frontOf(trunk, 0, 0.66).at.z + 0.02;
  const mouths = [
    part("mouthOpen", [0, 0.68, chin], openMouth(0.44, 0.28)),
    part("mouthSmile", [0, 0.72, chin], [arc(0.36, 0.09, 0.024, INK)]),
    part("mouthSad", [0, 0.66, chin], [arc(0.32, -0.08, 0.024, INK)]),
    part(
      "mouthO",
      [0, 0.68, chin],
      [slab(disc(0.08, 8, 1.15), 0.04, "#5b2333")],
    ),
  ];

  const crab = part(
    "cranc",
    [0, 0, 0],
    [],
    [
      ...legs,
      part(
        "body",
        [0, 0, 0],
        [trunk, ...spikes],
        [...eyes, claw(-1), claw(1), ...mouths],
      ),
    ],
  );
  // Its claws are already up, so they have little left to rise.
  crab.userData.lift = 0.3;
  return crab;
}

/** An outline with a hole, joined by a cut. */
const ring = (outside: number, inside: number) => [
  ...disc(outside, 8),
  disc(outside, 8)[0],
  disc(inside, 8)[0],
  ...disc(inside, 8).reverse(),
];
