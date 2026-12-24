// Eyes and mouths that move without getting into each other. Everything in an
// eye turns around the centre of the same ball, each layer over the last one,
// and a mouth lies on the skin and opens from the line of the lips.
import * as THREE from "three";

import {
  dome,
  fin,
  part,
  Shape,
  triangles,
  tube,
  type Color,
  type Point,
} from "./kit";

/** Where the skin of a shape is at a height, seen from an angle: 0 is the front
 *  and 90, the right. "aside" moves the look to the right. */
export function skinAt(shape: Shape, y: number, angle = 0, aside = 0) {
  const turn = (angle * Math.PI) / 180;
  const out = new THREE.Vector3(Math.sin(turn), 0, Math.cos(turn));
  const right = new THREE.Vector3(out.z, 0, -out.x);
  const ray = new THREE.Ray(
    out.clone().multiplyScalar(50).addScaledVector(right, aside).setY(y),
    out.clone().negate(),
  );
  const best = { at: ray.origin.clone(), normal: out.clone() };
  let nearest = Infinity;
  const target = new THREE.Vector3();
  for (let i = 0; i < shape.points.length; i += 3) {
    const [a, b, c] = shape.points.slice(i, i + 3);
    if (!ray.intersectTriangle(a, b, c, false, target)) continue;
    const distance = target.distanceTo(ray.origin);
    if (distance > nearest) continue;
    nearest = distance;
    best.at.copy(target);
    best.normal.copy(b).sub(a).cross(c.clone().sub(a)).normalize();
    if (best.normal.dot(out) < 0) best.normal.negate();
  }
  return best;
}

/** Where the front of a shape is at (x, y), and which way it looks. */
export const frontOf = (shape: Shape, x: number, y: number) =>
  skinAt(shape, y, 0, x);

/** Puts something on the front of a shape, looking where the skin looks, or
 *  more to the front. */
export function onFront<T extends THREE.Object3D>(
  object: T,
  shape: Shape,
  [x, y, out]: Point,
  front: number,
) {
  const { at, normal } = frontOf(shape, x, y);
  object.position.copy(at).addScaledVector(normal, out);
  object.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 0, 1),
    normal.lerp(new THREE.Vector3(0, 0, 1), front).normalize(),
  );
  return object;
}

export const disc = (radius: number, sides: number, stretch = 1, spin = 0) =>
  Array.from({ length: sides }, (_, i): [number, number] => {
    const angle = ((i + spin) / sides) * Math.PI * 2;
    return [Math.cos(angle) * radius, Math.sin(angle) * radius * stretch];
  });

const RADIANS = Math.PI / 180;

/** A point of a ball that looks to the front, from two angles. */
const onBall = (radius: number, side: number, up: number): Point => [
  Math.sin(side * RADIANS) * Math.cos(up * RADIANS) * radius,
  Math.sin(up * RADIANS) * radius,
  Math.cos(side * RADIANS) * Math.cos(up * RADIANS) * radius,
];

export type EyeOptions = {
  size: number;
  skin: Color; // the lid
  ink?: Color;
  white?: Color;
  pupil?: number; // half of its angle on the ball
  iris?: Color;
  lid?: number; // height of its edge when awake, in degrees: 90 is wide open
};

/** Half of a lid, from its middle to its edge. It is more than a quarter turn,
 *  so nothing shows behind it when it closes. */
const LID = 104;

/** A ball with its lid. "side" is -1 for the one on the left of the picture. */
export function eye(
  side: -1 | 1,
  {
    size,
    skin,
    ink = "#173042",
    white = "#f7fbfa",
    pupil = 30,
    iris,
    lid = 10,
  }: EyeOptions,
) {
  const name = side < 0 ? "L" : "R";
  /** A curve over the closed lid: the height of its middle and of its ends. */
  const lash = (middle: number, ends: number, wide: number) =>
    tube(
      [-1, -0.7, -0.35, 0, 0.35, 0.7, 1].map((u) =>
        onBall(size * 1.15, u * wide, middle + (ends - middle) * u * u),
      ),
      [0.05, 0.095, 0.115, 0.12, 0.115, 0.095, 0.05].map((n) => n * size),
      6,
      ink,
    );
  const cover = part(
    `lid${name}`,
    [0, 0, 0],
    [dome(size * 1.13, LID, 14, 6, skin).turn(-(lid + LID - 90))],
    [
      part(
        `rim${name}`,
        [0, 0, 0],
        [
          tube(
            Array.from({ length: 11 }, (_, i) =>
              onBall(size * 1.12, (i / 5 - 1) * 82, lid),
            ),
            [3, 6, 7.5, 8, 8, 8, 8, 8, 7.5, 6, 3].map((n) => (n / 100) * size),
            6,
            ink,
          ),
        ],
      ),
    ],
  );
  cover.userData.shut = lid + 99; // what it has to turn to close
  return part(
    `eye${name}`,
    [0, 0, 0],
    [],
    [
      part(`white${name}`, [0, 0, 0], [dome(size, 180, 12, 6, white)]),
      part(
        `pupil${name}`,
        [0, 0, 0],
        [
          ...(iris
            ? [dome(size * 1.01, pupil * 1.5, 12, 3, iris).turn(90)]
            : []),
          dome(size * 1.025, pupil, 10, 2, ink).turn(90),
          dome(size * 1.035, pupil * 0.36, 6, 1, "#ffffff").turn(
            90 - pupil * 0.45,
            -pupil * 0.4,
          ),
        ],
      ),
      cover,
      part(`happy${name}`, [0, 0, 0], [lash(20, -14, 50)]),
      part(`closed${name}`, [0, 0, 0], [lash(-28, -6, 50)]),
      part(`heart${name}`, [0, 0, size * 0.9], [heart(size * 1.25)]),
    ],
  );
}

export const heart = (size: number, color: Color = "#f0705f") =>
  fin(
    (
      [
        [0, -1],
        [0.62, -0.42],
        [1, 0.18],
        [0.92, 0.66],
        [0.5, 0.86],
        [0.14, 0.72],
        [0, 0.42],
        [-0.14, 0.72],
        [-0.5, 0.86],
        [-0.92, 0.66],
        [-1, 0.18],
        [-0.62, -0.42],
      ] as [number, number][]
    ).map(([x, y]) => [x * size, y * size]),
    size * 0.55,
    color,
    [0, size * 0.05],
  );

export type MouthOptions = {
  at: number; // height of the line of the lips, in the middle
  width: number;
  height: number; // when it is wide open
  line?: (x: number) => number; // the line of the lips, from its middle
  smile?: number; // how much its ends go up when it is closed
  lip?: Color; // the lower one, if it shows
};

/** The only mouth of a character. It lies on the skin from the line of the lips
 *  down, and it is the same line that opens: nothing comes out of nowhere. */
export function mouth(
  skin: Shape,
  { at, width, height, line = () => 0, smile = 0, lip }: MouthOptions,
) {
  const half = width / 2;
  const front = frontOf(skin, 0, at).at.z;
  const draw = (open: number) => {
    const thin = lip ? 0 : 0.034;
    /** From one side to the other, and from the line of the lips to the edge. */
    const point = (u: number, v: number, out: number): Point => {
      const x = u * half;
      const depth = thin + (height - thin) * open;
      const y =
        line(x) +
        smile * (1 - open * 0.75) * u * u -
        depth * (1 - Math.abs(u) ** 2.3) ** 0.75 * v;
      return [x, y, frontOf(skin, x, at + y).at.z - front + out];
    };
    const sheet = (
      wide: number,
      from: (u: number) => number,
      to: number,
      out: number,
      color: Color,
    ) => {
      const [columns, rows] = [10, 3];
      const spot = (i: number, k: number) => {
        const u = ((i / columns) * 2 - 1) * wide;
        return point(u, from(u) + ((to - from(u)) * k) / rows, out);
      };
      const faces: Point[][] = [];
      for (let i = 0; i < columns; i++)
        for (let k = 0; k < rows; k++)
          faces.push([
            spot(i, k),
            spot(i, k + 1),
            spot(i + 1, k + 1),
            spot(i + 1, k),
          ]);
      return triangles(faces, color);
    };
    const shapes = [
      sheet(1, () => 0, 1, 0, "#5b2333"),
      sheet(0.9, () => 0, 0.3 * open, 0.006, "#471a29"),
      // The tongue rises from below.
      sheet(
        0.6,
        (u) => 0.95 - (0.37 - 0.3 * u * u) * open,
        0.95,
        0.015,
        "#ef8576",
      ),
    ];
    if (lip)
      shapes.push(
        tube(
          [-1, -0.86, -0.62, -0.32, 0, 0.32, 0.62, 0.86, 1].map((u) =>
            point(u, 1, 0),
          ),
          [0.02, 0.045, 0.058, 0.064, 0.066, 0.064, 0.058, 0.045, 0.02],
          6,
          lip,
        ),
      );
    return shapes;
  };
  const group = part("mouth", [0, at, front + 0.03], draw(0));
  const { geometry } = group.children[0] as THREE.Mesh;
  geometry.morphAttributes.position = [
    new Shape()
      .add(...draw(1))
      .geometry()
      .getAttribute("position"),
  ];
  (group.children[0] as THREE.Mesh).updateMorphTargets();
  group.userData.height = height;
  return group;
}
