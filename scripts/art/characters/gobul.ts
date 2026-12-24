// The catfish of the logo: a wide head that takes itself seriously, whiskers
// that say what it feels, and a felt hat a little too small.
import type * as THREE from "three";

import type { Skin as SkinName } from "@/data/rewards";
import { disc, eye, frontOf, mouth, onFront } from "../face";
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

export type Skin = {
  back: string;
  side: string;
  spot: string;
  belly: string;
  lip: string;
  fin: string;
  spots: number; // how much of the back has them, from 0 to 1
};

/** The first is the usual colour of the river. The rest are rare, but real:
 *  now and then a wels catfish is born like this. */
export const skins = {
  river: {
    back: "#4d82a0",
    side: "#74a9c0",
    spot: "#41728f",
    belly: "#f1f1e6",
    lip: "#3b6d8c",
    fin: "#457897",
    spots: 0.2,
  },
  albino: {
    back: "#efc9b4",
    side: "#f7e2d0",
    spot: "#f3d5c0",
    belly: "#fffaf0",
    lip: "#dd9c8d",
    fin: "#ebb5a2",
    spots: 0.25,
  },
  mandarin: {
    back: "#e08a4a",
    side: "#f0b478",
    spot: "#4d4a56",
    belly: "#fbeedb",
    lip: "#b9603a",
    fin: "#c96f3f",
    spots: 0.3,
  },
  melanic: {
    back: "#3b4356",
    side: "#59627a",
    spot: "#2c3344",
    belly: "#c9ccd6",
    lip: "#262c3b",
    fin: "#333a4c",
    spots: 0.35,
  },
} satisfies Record<SkinName, Skin>;

const INK = "#173042";

export function gobul(skin: Skin = skins.river) {
  const bodyPaint: Paint = (at, normal) => {
    const speckle =
      Math.abs(Math.sin(at.x * 12.9 + at.y * 78.2 + at.z * 37.7) * 43758.5) % 1;
    // The belly: the front, under the lip.
    const front = at.z > 0.12 + Math.abs(at.x) * 0.28;
    if (front && at.y < 0.89 && normal.z > 0.1) return skin.belly;
    if (at.y < 0.3) return mix(skin.side, skin.belly, 0.35);
    // The face is left clean.
    if (speckle < skin.spots && (at.y > 1.2 || at.z < 0.2)) return skin.spot;
    return mix(
      skin.side,
      skin.back,
      (at.y - 0.6) * 1.1 + (normal.y > 0.5 ? 0.35 : 0),
    );
  };

  const trunk = tower(
    [
      { y: 0, x: 0.54, z: 0.48 },
      { y: 0.09, x: 0.76, z: 0.66 },
      { y: 0.3, x: 0.9, z: 0.82, at: [0, 0.05] },
      // The chin goes straight up to the lip, so the mouth has where to open.
      { y: 0.5, x: 0.97, z: 0.87, at: [0, 0.09], square: 0.06 },
      { y: 0.74, x: 1.03, z: 0.89, at: [0, 0.1], square: 0.1 },
      { y: 0.89, x: 1.17, z: 0.91, at: [0, 0.09], square: 0.14 },
      { y: 1.12, x: 1.21, z: 0.91, at: [0, 0.05], square: 0.18 },
      { y: 1.35, x: 1.01, z: 0.72, at: [0, -0.03], square: 0.12 },
      { y: 1.48, x: 0.69, z: 0.47, at: [0, -0.09] },
      { y: 1.53, x: 0.3, z: 0.2, at: [0, -0.12] },
    ],
    14,
    undefined,
    0.5,
  )
    .jitter(0.01, 3)
    .paint(bodyPaint, 0.03);

  const lidColor = mix(skin.back, skin.lip, 0.55);
  const eyes = ([-1, 1] as const).map((side) =>
    onFront(
      eye(side, { size: 0.21, skin: lidColor, lid: 16 }),
      trunk,
      [side * 0.6, 1.22, -0.03],
      0.7,
    ),
  );
  const nostrils = [-1, 1].map((side) => {
    const { at } = frontOf(trunk, side * 0.17, 1.12);
    return slab(disc(0.036, 6), 0.03, INK).turn(-28).move(at.x, at.y, at.z);
  });

  // The lip follows the front of the head, and each whisker continues it.
  const LIP = 0.94;
  const droop = (x: number) =>
    -0.055 * (1 - Math.cos(Math.min(1, Math.abs(x)) * Math.PI));
  const lipAt = (x: number): Point => {
    const y = LIP + droop(x);
    return [x, y, frontOf(trunk, x, y).at.z + 0.035];
  };
  const lip = part(
    "lip",
    [0, 0, 0],
    [
      tube(
        [-0.98, -0.78, -0.55, -0.3, 0, 0.3, 0.55, 0.78, 0.98].map(lipAt),
        [0.1, 0.105, 0.095, 0.085, 0.08, 0.085, 0.095, 0.105, 0.1],
        8,
        skin.lip,
      ),
      ...nostrils,
    ],
  );
  const jaws = mouth(trunk, {
    at: LIP,
    width: 1.3,
    height: 0.46,
    line: droop,
    lip: skin.lip,
  });
  // Two short whiskers hang from the lower lip.
  const chin = part(
    "chin",
    [0, LIP, 0],
    [-1, 1].map((side) => {
      const x = side * 0.27;
      return tube(
        [
          [0, 0.02, 0],
          [side * 0.015, -0.11, 0.05],
          [side * 0.07, -0.22, 0.045],
        ],
        [0.036, 0.031, 0.014],
        6,
        skin.lip,
      ).move(x, droop(x), frontOf(trunk, x, LIP).at.z + 0.06);
    }),
  );

  const whisker = (side: -1 | 1) => {
    const name = side < 0 ? "L" : "R";
    const [x, y, z] = lipAt(side * 0.98);
    // Each stretch turns from the one before it.
    const stretches: Point[] = [
      [side * 0.36, -0.03, 0.02],
      [side * 0.25, 0.24, -0.02],
      [side * 0.05, 0.34, -0.02],
      [side * -0.12, 0.28, 0],
      [side * -0.2, 0.08, 0.02],
    ];
    const widths = [0.105, 0.098, 0.088, 0.076, 0.062, 0.04];
    const tip = part(`tip${name}`, stretches[stretches.length - 1], []);
    const chain = stretches.reduceRight<THREE.Object3D[]>(
      (inner, to, i) => {
        const at: Point = i === 0 ? [x, y, z] : stretches[i - 1];
        return [
          part(
            `whisker${name}${i + 1}`,
            at,
            [
              tube(
                [
                  [-to[0] * 0.08, -to[1] * 0.08, 0],
                  [to[0] * 0.5, to[1] * 0.5, to[2] * 0.5],
                  to,
                ],
                [widths[i], (widths[i] + widths[i + 1]) / 2, widths[i + 1]],
                7,
                mix(skin.lip, skin.back, i / 8),
              ),
              // Rounds off the joint, however much it bends.
              ball(widths[i] * 0.93, 1, mix(skin.lip, skin.back, i / 8)),
            ],
            inner,
          ),
        ];
      },
      [tip],
    );
    return chain[0];
  };

  const arm = (side: -1 | 1) => {
    const shape = fin(
      [
        [0, 0.13],
        [0.2, 0.17],
        [0.44, 0.1],
        [0.6, -0.04],
        [0.56, -0.16],
        [0.44, -0.2],
        [0.3, -0.22],
        [0.14, -0.2],
        [0, -0.12],
      ],
      0.13,
      (at) => mix(skin.fin, skin.side, at.x * 1.1),
      [0.18, -0.02],
    );
    if (side < 0) shape.scale(-1, 1, 1);
    const name = side < 0 ? "L" : "R";
    const group = part(
      `arm${name}`,
      [side * 0.84, 0.56, 0.46],
      [shape],
      [part(`hand${name}`, [side * 0.46, -0.06, 0.04], [])],
    );
    group.rotation.set(0.1, side * -0.2, side * -0.8);
    return group;
  };

  const tail = part(
    "tail",
    [0.1, 0.22, -0.55],
    [
      tube(
        [
          [-0.1, 0.05, 0.2],
          [0.22, 0, -0.16],
          [0.62, 0.02, -0.22],
        ],
        [
          [0.36, 0.3],
          [0.27, 0.22],
          [0.18, 0.15],
        ],
        8,
        (at) => mix(skin.side, skin.back, at.y * 3 + 0.5),
        [0, 1, 0],
      )
        .jitter(0.012, 2)
        .paint((at) => mix(skin.side, skin.back, at.y * 3 + 0.5)),
    ],
    [
      part(
        "tail2",
        [0.6, 0.02, -0.22],
        [
          tube(
            [
              [-0.05, 0, 0],
              [0.24, 0.08, 0.02],
              [0.42, 0.24, 0.06],
            ],
            [
              [0.185, 0.155],
              [0.14, 0.11],
              [0.1, 0.07],
            ],
            8,
            skin.side,
            [0, 1, 0],
          ),
        ],
        [
          part(
            "tail3",
            [0.4, 0.22, 0.05],
            [
              fin(
                [
                  [-0.06, -0.08],
                  [0.12, -0.2],
                  [0.36, -0.14],
                  [0.42, 0.08],
                  [0.34, 0.3],
                  [0.12, 0.42],
                  [-0.08, 0.3],
                  [-0.12, 0.08],
                ],
                0.09,
                (at) => mix(skin.fin, skin.side, at.x * 1.4),
                [0.06, 0.08],
              ).turn(0, -14, 24),
            ],
          ),
        ],
      ),
    ],
  );

  const hat = part("hat", [0, 1.47, -0.1], []);
  hat.rotation.set(-0.06, 0, 0.05);

  const fish = part(
    "gobul",
    [0, 0, 0],
    [],
    [
      part(
        "body",
        [0, 0, 0],
        [trunk],
        [
          ...eyes,
          jaws,
          lip,
          chin,
          whisker(-1),
          whisker(1),
          arm(-1),
          arm(1),
          tail,
          hat,
        ],
      ),
    ],
  );
  // Its fins stay under the whiskers.
  fish.userData.lift = 0.36;
  return fish;
}
