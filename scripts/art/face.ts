// Eyes and mouths. Each expression is a part of its own, and a gesture shows
// the ones that it needs.
import * as THREE from "three";

import {
  ball,
  fin,
  part,
  Shape,
  slab,
  tube,
  type Color,
  type Point,
} from "./kit";

/** Where the front of a shape is at (x, y), and which way it looks. */
export function frontOf(shape: Shape, x: number, y: number) {
  const ray = new THREE.Ray(
    new THREE.Vector3(x, y, 50),
    new THREE.Vector3(0, 0, -1),
  );
  const best = {
    at: new THREE.Vector3(x, y, -Infinity),
    normal: new THREE.Vector3(0, 0, 1),
  };
  const target = new THREE.Vector3();
  for (let i = 0; i < shape.points.length; i += 3) {
    const [a, b, c] = shape.points.slice(i, i + 3);
    if (ray.intersectTriangle(a, b, c, false, target) && target.z > best.at.z) {
      best.at.copy(target);
      best.normal.copy(b).sub(a).cross(c.clone().sub(a)).normalize();
      if (best.normal.z < 0) best.normal.negate();
    }
  }
  return best;
}

export const disc = (radius: number, sides: number, stretch = 1, spin = 0) =>
  Array.from({ length: sides }, (_, i): [number, number] => {
    const angle = ((i + spin) / sides) * Math.PI * 2;
    return [Math.cos(angle) * radius, Math.sin(angle) * radius * stretch];
  });

/** A smile, or the opposite with a negative bend. */
export function arc(
  width: number,
  bend: number,
  thick: number,
  color: Color,
  steps = 6,
) {
  const path = Array.from({ length: steps + 1 }, (_, i): Point => {
    const t = (i / steps) * 2 - 1;
    return [(t * width) / 2, bend * (t * t - 1), 0];
  });
  return tube(
    path,
    path.map((_, i) => (i === 0 || i === steps ? thick * 0.55 : thick)),
    6,
    color,
  );
}

export type EyeOptions = {
  size: number;
  skin: Color; // the lid
  ink?: Color;
  white?: Color;
  pupil?: number; // as a part of the eye
  iris?: Color;
  lid?: number; // how closed it is when awake, from 0 to 1
  tall?: number;
};

/** Looks to the front. "side" is -1 for the one on the left of the picture. */
export function eye(
  side: -1 | 1,
  {
    size,
    skin,
    ink = "#173042",
    white = "#f7fbfa",
    pupil = 0.55,
    iris,
    lid = 0,
    tall = 1,
  }: EyeOptions,
) {
  const name = side < 0 ? "L" : "R";
  const thick = size * 0.22;
  const look = [
    ...(iris
      ? [
          slab(disc(size * pupil * 1.35, 10), thick * 0.4, iris).move(
            0,
            0,
            thick * 0.55,
          ),
        ]
      : []),
    slab(disc(size * pupil, 9), thick * 0.4, ink).move(0, 0, thick * 0.75),
    slab(disc(size * pupil * 0.36, 5), thick * 0.3, "#ffffff").move(
      -size * pupil * 0.34,
      size * pupil * 0.4,
      thick * 0.95,
    ),
  ];
  // The lid covers the eye from above. It is cut flat, for a serious look.
  const cover = disc(size * 1.07, 12, tall).filter(([, y]) => y > 0.01);
  const lids = part(
    `lid${name}`,
    [0, size * tall * (1 - lid), thick * 0.72],
    [slab([[size * 1.07, 0], ...cover, [-size * 1.07, 0]], thick * 1.35, skin)],
  );
  return part(
    `eye${name}`,
    [0, 0, 0],
    [],
    [
      part(
        `open${name}`,
        [0, 0, 0],
        [slab(disc(size, 12, tall), thick, white)],
        [part(`pupil${name}`, [0, 0, 0], look), lids],
      ),
      part(
        `happy${name}`,
        [0, -size * 0.35, thick * 0.6],
        [arc(size * 1.9, -size * 0.85, size * 0.2, ink)],
      ),
      part(
        `closed${name}`,
        [0, size * 0.1, thick * 0.6],
        [arc(size * 1.8, size * 0.45, size * 0.17, ink)],
      ),
      part(`heart${name}`, [0, 0, thick * 0.6], [heart(size * 1.15)]),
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

/** An open mouth: a dark hollow with the tongue inside. */
export function openMouth(
  width: number,
  height: number,
  {
    inside = "#5b2333",
    tongue = "#ef8576",
  }: { inside?: Color; tongue?: Color } = {},
) {
  const outline: [number, number][] = [
    [-0.5, 0.42],
    [-0.36, 0.5],
    [0.36, 0.5],
    [0.5, 0.42],
    [0.42, -0.05],
    [0.24, -0.4],
    [0, -0.5],
    [-0.24, -0.4],
    [-0.42, -0.05],
  ].map(([x, y]) => [x * width, y * height]);
  const lick: [number, number][] = [
    [-0.3, -0.18],
    [-0.12, -0.02],
    [0.12, -0.02],
    [0.3, -0.18],
    [0.2, -0.38],
    [0, -0.46],
    [-0.2, -0.38],
  ].map(([x, y]) => [x * width, y * height]);
  return [
    slab(outline, 0.05, inside),
    slab(lick, 0.03, tongue).move(0, 0, 0.035),
  ];
}

/** A rounded end for an arm. */
export const ball2 = (radius: number, color: Color) =>
  ball(radius, 1, color)
    .jitter(radius * 0.05, 2)
    .paint(color, 0.04);
