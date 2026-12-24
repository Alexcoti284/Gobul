// The catfish of the logo: a wide head that takes itself seriously, whiskers
// that say what it feels, and a felt hat a little too small.
import * as THREE from "three";

import type { Skin as SkinName } from "@/data/rewards";
import { arc, disc, eye, frontOf, openMouth } from "../face";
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
    if (front && at.y < 0.94 && normal.z > 0.1) return skin.belly;
    if (at.y < 0.3) return mix(skin.side, skin.belly, 0.35);
    if (speckle < skin.spots) return skin.spot;
    return mix(
      skin.side,
      skin.back,
      (at.y - 0.6) * 1.1 + (normal.y > 0.5 ? 0.35 : 0),
    );
  };

  const trunk = tower(
    [
      { y: 0, x: 0.52, z: 0.46 },
      { y: 0.09, x: 0.72, z: 0.62 },
      { y: 0.36, x: 0.88, z: 0.76, at: [0, 0.02] },
      { y: 0.72, x: 0.98, z: 0.83, at: [0, 0.04] },
      // The lip juts out over the chin.
      { y: 0.94, x: 1.2, z: 0.96, at: [0, 0.07], square: 0.14 },
      { y: 1.14, x: 1.2, z: 0.92, at: [0, 0.03], square: 0.18 },
      { y: 1.34, x: 1.0, z: 0.72, at: [0, -0.04], square: 0.12 },
      { y: 1.47, x: 0.68, z: 0.46, at: [0, -0.1] },
      { y: 1.52, x: 0.3, z: 0.2, at: [0, -0.12] },
    ],
    14,
    undefined,
    0.5,
  )
    .jitter(0.018, 3)
    .paint(bodyPaint, 0.03);

  const place = (
    object: THREE.Object3D,
    x: number,
    y: number,
    out = 0,
    face = 0.6,
  ) => {
    const { at, normal } = frontOf(trunk, x, y);
    object.position.copy(at).addScaledVector(normal, out);
    const look = normal.lerp(new THREE.Vector3(0, 0, 1), face).normalize();
    object.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), look);
    return object;
  };

  const lidColor = mix(skin.back, skin.lip, 0.55);
  const eyes = ([-1, 1] as const).map((side) =>
    place(
      eye(side, { size: 0.19, skin: lidColor, lid: 0.42, pupil: 0.55 }),
      side * 0.66,
      1.16,
      -0.005,
      0.62,
    ),
  );
  const nostrils = [-1, 1].map((side) => {
    const { at } = frontOf(trunk, side * 0.17, 1.12);
    return slab(disc(0.036, 6), 0.03, INK).turn(-28).move(at.x, at.y, at.z);
  });

  // The lip follows the front of the head, and each whisker continues it.
  const lipAt = (x: number): Point => {
    const y =
      0.95 -
      0.1 * (1 - Math.cos(Math.min(1, Math.abs(x)) * Math.PI)) * 0.5 -
      (Math.abs(x) > 0.75 ? 0.02 : 0);
    const { at } = frontOf(trunk, x, y);
    return [x, y, at.z + 0.02];
  };
  const barbels = [-1, 1].map((side) => {
    const [x, y, z] = lipAt(side * 0.24);
    return tube(
      [
        [0, 0.02, -0.02],
        [side * 0.02, -0.12, 0.05],
        [side * 0.09, -0.24, 0.07],
      ],
      [0.034, 0.03, 0.016],
      5,
      skin.lip,
    ).move(x, y - 0.1, z);
  });
  const lip = part(
    "lip",
    [0, 0, 0],
    [
      tube(
        [-0.98, -0.78, -0.55, -0.3, 0, 0.3, 0.55, 0.78, 0.98].map(lipAt),
        [0.1, 0.105, 0.09, 0.075, 0.07, 0.075, 0.09, 0.105, 0.1],
        7,
        skin.lip,
      ),
      ...nostrils,
      ...barbels,
    ],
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
      [side * 0.84, 0.62, 0.46],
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

  // Flat on the chin, or a crooked facet would bend the smile.
  const chin = frontOf(trunk, 0, 0.66).at.z + 0.03;
  const mouths = [
    part("mouthOpen", [0, 0.63, chin], openMouth(0.74, 0.44)),
    part("mouthSmile", [0, 0.72, chin], [arc(0.52, 0.13, 0.03, INK)]),
    part("mouthSad", [0, 0.62, chin], [arc(0.4, -0.12, 0.03, INK)]),
    part(
      "mouthO",
      [0, 0.66, chin],
      [slab(disc(0.12, 9, 1.15), 0.05, "#5b2333")],
    ),
  ];

  const hat = part("hat", [0, 1.47, -0.1], []);
  hat.rotation.set(-0.06, 0, 0.05);

  return part(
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
          lip,
          whisker(-1),
          whisker(1),
          arm(-1),
          arm(1),
          tail,
          ...mouths,
          hat,
        ],
      ),
    ],
  );
}
