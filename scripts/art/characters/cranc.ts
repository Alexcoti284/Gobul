// The crab that guards the chests. It wears their key and trusts nobody.

import { disc, eye, mouth } from "../face";
import {
  ball,
  fin,
  mix,
  part,
  slab,
  tower,
  tube,
  type Paint,
  type Point,
} from "../kit";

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

  // Each eye is a ball at the end of its stalk, with the shell for a lid.
  const eyes = ([-1, 1] as const).map((side) => {
    const ball = eye(side, { size: 0.165, skin: deep, lid: 26, pupil: 29 });
    ball.position.set(side * 0.05, 0.34, 0.03);
    return part(
      `stalk${side < 0 ? "L" : "R"}`,
      [side * 0.27, 0.98, 0.16],
      [
        tube(
          [
            [0, -0.06, 0],
            [side * 0.02, 0.12, 0.01],
            [side * 0.045, 0.28, 0.02],
          ],
          [0.085, 0.066, 0.075],
          7,
          coral,
        ),
      ],
      [ball],
    );
  });

  // It hangs from the small claw.
  const key = part(
    "key",
    [0.0, 0.3, 0.2],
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
      [side * 0.86, 0.62, 0.36],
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

  // The hips go with the body, and the feet stay on the ground.
  const shell: Paint = (at) => mix(deep, coral, at.y * 2 + 0.55);
  const legs = ([-1, 1] as const).flatMap((side) =>
    [0, 1, 2].flatMap((i) => {
      const id = `${side < 0 ? "L" : "R"}${i + 1}`;
      const spread = -0.02 - i * 0.18;
      const hip: Point = [side * (0.78 - i * 0.05), 0.46, 0.02 - i * 0.19];
      const knee: Point = [side * (0.48 - i * 0.02), 0.17, spread * 0.5];
      const foot: Point = [side * 0.2, -0.61, spread * 0.5];
      return [
        part(
          `thigh${id}`,
          hip,
          [tube([[0, 0, 0], knee], [0.1, 0.075], 7, shell)],
          [
            part(`shin${id}`, knee, [
              tube(
                [
                  [0, 0, 0],
                  [foot[0] * 0.62, foot[1] * 0.45, foot[2] * 0.5],
                  foot,
                ],
                [0.074, 0.06, 0.014],
                7,
                shell,
              ),
              ball(0.088, 1, light),
            ]),
          ],
        ),
        part(
          `foot${id}`,
          [
            hip[0] + knee[0] + foot[0],
            hip[1] + knee[1] + foot[1],
            hip[2] + knee[2] + foot[2],
          ],
          [],
        ),
      ];
    }),
  );
  const hips = legs
    .filter(({ name }) => name.startsWith("thigh"))
    .map(({ name, position }) =>
      part(name.replace("thigh", "hip"), position.toArray(), []),
    );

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
        [
          ...hips,
          ...eyes,
          claw(-1),
          claw(1),
          mouth(trunk, { at: 0.7, width: 0.4, height: 0.27, smile: 0.05 }),
        ],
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
