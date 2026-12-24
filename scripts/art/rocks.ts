// Rocks and land. Each one is a single skin around a solid, however many bumps
// it has: nothing crosses, and no sliver is left between two stones.
import * as THREE from "three";
import { ConvexGeometry } from "three/addons/geometries/ConvexGeometry.js";

import {
  eachEdge,
  fromGeometry,
  mix,
  randomFrom,
  Shape,
  type Point,
} from "./kit";

/** How far a point is from the surface, more or less. Inside, less than zero. */
export type Solid = (x: number, y: number, z: number) => number;

const AXES = [0, 1, 2] as const;

/** Wraps a solid in facets of about the size of a cell. What reaches the end of
 *  the box stays open. */
export function carve(
  solid: Solid,
  [from, to]: [Point, Point],
  cell: number,
  seed = 1,
) {
  const count = AXES.map((i) => Math.ceil((to[i] - from[i]) / cell) + 1);
  const steps = [1, count[0], count[0] * count[1]];
  const at = (axis: number, n: number) => from[axis] + n * cell;
  const values = new Float32Array(count[0] * count[1] * count[2]);
  for (let z = 0, i = 0; z < count[2]; z++)
    for (let y = 0; y < count[1]; y++)
      for (let x = 0; x < count[0]; x++, i++)
        values[i] = solid(at(0, x), at(1, y), at(2, z));

  // One corner in each cell that the surface crosses, in the middle of where it
  // crosses its edges.
  const corners = new Map<number, THREE.Vector3>();
  const random = randomFrom(seed * 71 + 5);
  for (let z = 0; z < count[2] - 1; z++)
    for (let y = 0; y < count[1] - 1; y++)
      for (let x = 0; x < count[0] - 1; x++) {
        const i = x + y * steps[1] + z * steps[2];
        const sum = new THREE.Vector3();
        let crossed = 0;
        for (let c = 0; c < 8; c++)
          for (const axis of AXES) {
            if (c & (1 << axis)) continue;
            const place = AXES.map((k) => (c >> k) & 1);
            const a = i + place[0] + place[1] * steps[1] + place[2] * steps[2];
            const [va, vb] = [values[a], values[a + steps[axis]]];
            if (va < 0 === vb < 0) continue;
            place[axis] += va / (va - vb);
            sum.add(new THREE.Vector3(...place));
            crossed++;
          }
        if (!crossed) continue;
        sum.divideScalar(crossed);
        // A bit out of line, or it would look like a grid.
        for (const axis of AXES)
          sum.setComponent(
            axis,
            sum.getComponent(axis) + (random() - 0.5) * 0.3,
          );
        corners.set(
          i,
          sum
            .add(new THREE.Vector3(x, y, z))
            .multiplyScalar(cell)
            .add(new THREE.Vector3(...from)),
        );
      }

  // And two facets around each edge that it crosses.
  const skin: THREE.Vector3[] = [];
  for (let i = 0; i < values.length; i++)
    for (const axis of AXES) {
      const place = [
        i % count[0],
        Math.floor(i / steps[1]) % count[1],
        Math.floor(i / steps[2]),
      ];
      if (place[axis] === count[axis] - 1) continue;
      const isInside = values[i] < 0;
      if (isInside === values[i + steps[axis]] < 0) continue;
      const [u, v] = [steps[(axis + 1) % 3], steps[(axis + 2) % 3]];
      const around = [i, i - u, i - u - v, i - v].map((n) => corners.get(n));
      if (around.some((corner) => !corner)) continue;
      const [a, b, c, d] = (isInside ? around : around.reverse()) as Quad;
      // Cut by the short side, unless the skin would fold there.
      const ways = [
        [a, b, c, a, c, d],
        [b, c, d, b, d, a],
      ];
      if (a.distanceTo(c) > b.distanceTo(d)) ways.reverse();
      const [best, other] = ways.map(bend);
      skin.push(...(best < 0.2 && other > best ? ways[1] : ways[0]));
    }
  unfold(skin);
  return new Shape(skin.map((corner) => corner.clone())).paint("#ffffff");
}
type Quad = [THREE.Vector3, THREE.Vector3, THREE.Vector3, THREE.Vector3];

/** From 1, if two triangles are flat, to -1, if one is over the other. */
const bend = (points: THREE.Vector3[]) => {
  const [one, other] = [points.slice(0, 3), points.slice(3)].map((corners) =>
    new THREE.Triangle(...(corners as Triple)).getNormal(new THREE.Vector3()),
  );
  return one.dot(other);
};

/** Where a skin folds over itself, its corners go nearer to those around. */
function unfold(skin: THREE.Vector3[]) {
  const near = new Map<THREE.Vector3, Set<THREE.Vector3>>();
  skin.forEach((corner, i) => {
    const others = near.get(corner) ?? new Set();
    for (const k of [1, 2]) others.add(skin[i - (i % 3) + ((i + k) % 3)]);
    near.set(corner, others);
  });
  for (let times = 0; times < 30; times++) {
    const folded = new Set<THREE.Vector3>();
    eachEdge(skin, (...both) => {
      const corners = both.flatMap((i) => skin.slice(i * 3, i * 3 + 3));
      if (bend(corners) < 0) corners.forEach((corner) => folded.add(corner));
    });
    const moved = [...folded].map((corner) => {
      const others = [...near.get(corner)!];
      const middle = others
        .reduce((sum, other) => sum.add(other), new THREE.Vector3())
        .divideScalar(others.length);
      return middle.lerp(corner, 0.6);
    });
    [...folded].forEach((corner, i) => corner.copy(moved[i]));
    if (!folded.size) return;
  }
}

// ---- Solids -----------------------------------------------------------------

export const blob =
  ([x, y, z]: Point, [rx, ry, rz]: Point): Solid =>
  (px, py, pz) => {
    const [a, b, c] = [(px - x) / rx, (py - y) / ry, (pz - z) / rz];
    const near = Math.hypot(a, b, c);
    return (
      (near * (near - 1)) / Math.max(1e-6, Math.hypot(a / rx, b / ry, c / rz))
    );
  };

/** The highest point of a solid at some place, to put things on it. */
export function heightAt(solid: Solid, x: number, z: number, from = 8) {
  for (let y = from; y > -2; y -= 0.02) if (solid(x, y, z) < 0) return y;
  return 0;
}

/** Without the faces that look away from someone in front, never seen. */
export function facing(shape: Shape) {
  const kept = new Shape();
  for (let i = 0; i < shape.points.length; i += 3) {
    const corners = shape.points.slice(i, i + 3) as Triple;
    const normal = new THREE.Triangle(...corners).getNormal(
      new THREE.Vector3(),
    );
    if (normal.z < -0.45 && normal.y < 0.5) continue;
    kept.points.push(...corners);
    kept.colors.push(shape.colors[i / 3]);
  }
  return kept;
}
type Triple = [THREE.Vector3, THREE.Vector3, THREE.Vector3];

/** Several in one, with soft joints of this size. */
export const joined =
  (solids: Solid[], soft: number): Solid =>
  (x, y, z) =>
    solids.reduce((near, solid) => {
      const far = solid(x, y, z);
      const h = Math.max(soft - Math.abs(near - far), 0) / soft;
      return Math.min(near, far) - (h * h * soft) / 4;
    }, 1e3);

const chance = (x: number, y: number, z: number, seed: number) =>
  Math.abs(Math.sin(x * 127.1 + y * 311.7 + z * 74.7 + seed * 53.3) * 43758.5) %
  1;

/** Smooth bumps between -1 and 1, of one unit. */
export function bumps(x: number, y: number, z: number, seed: number) {
  const low = [x, y, z].map(Math.floor);
  const t = [x, y, z].map((n, i) => n - low[i]).map((n) => n * n * (3 - 2 * n));
  let sum = 0;
  for (let c = 0; c < 8; c++) {
    const [a, b, d] = AXES.map((k) => (c >> k) & 1);
    sum +=
      chance(low[0] + a, low[1] + b, low[2] + d, seed) *
      (a ? t[0] : 1 - t[0]) *
      (b ? t[1] : 1 - t[1]) *
      (d ? t[2] : 1 - t[2]);
  }
  return sum * 2 - 1;
}

/** Uneven, and cut by some planes, which leave big facets. */
export function worn(
  solid: Solid,
  {
    rough = 0.2,
    size = 1,
    seed = 1,
    cuts = [] as [normal: Point, away: number][],
  } = {},
): Solid {
  const planes = cuts.map(
    ([normal, away]) =>
      [new THREE.Vector3(...normal).normalize(), away] as const,
  );
  return (x, y, z) =>
    Math.max(
      solid(x, y, z) + bumps(x / size, y / size, z / size, seed) * rough,
      ...planes.map(([n, away]) => n.x * x + n.y * y + n.z * z - away),
    );
}

// ---- Stones -----------------------------------------------------------------

/** Lit from above, and never black below. */
export const stony =
  (low = "#77717f", high = "#a29da3") =>
  (_: THREE.Vector3, normal: THREE.Vector3) =>
    mix(low, high, 0.42 + normal.y * 0.5 - normal.x * 0.14);

/** A loose stone, that sits on the ground. It has no hollows. */
export function rock(
  seed: number,
  [width, height, depth]: Point,
  low?: string,
  high?: string,
) {
  const random = randomFrom(seed * 13 + 1);
  const points = Array.from({ length: 26 }, (_, i) => {
    // Evenly around, each one a bit nearer or farther.
    const y = 1 - (i + 0.5) / 13;
    const turn = i * 2.4 + random() * 0.5;
    const wide = Math.sqrt(1 - y * y);
    return new THREE.Vector3(
      Math.cos(turn) * wide,
      Math.min(0.74, Math.max(-0.5, y)),
      Math.sin(turn) * wide,
    ).multiplyScalar(0.44 + random() * 0.14);
  });
  return fromGeometry(new ConvexGeometry(points), "#ffffff")
    .scale(width, height, depth)
    .move(0, height * 0.22, 0)
    .paint(stony(low, high), 0.045, seed);
}

export type Land = { seed: number; size: Point; at?: Point };

/** Land that comes out of the sea: cliffs at the shore, and grass on top. The
 *  hills that touch are one. */
export function range(
  hills: Land[],
  {
    grass = "#86a588",
    dry = "#b3b68f",
    stone = "#aaa39d",
    dark = "#878189",
    cell = Math.sqrt(hills[0].size[0] * hills[0].size[2]) / 9,
  } = {},
) {
  const [{ seed }] = hills;
  const random = randomFrom(seed);
  const all = hills.map((one) => mound(one, cell));
  const solid = joined(
    all.map((one) => one.solid),
    cell * 1.2,
  );
  const box = new THREE.Box3();
  for (const { size, at = [0, 0, 0] } of hills) {
    const [w, h, d] = size;
    box.expandByPoint(
      new THREE.Vector3(at[0] - w * 0.66, -cell * 1.5, at[2] - d * 0.66),
    );
    box.expandByPoint(
      new THREE.Vector3(
        at[0] + w * 0.66,
        at[1] + h * 1.15 + cell,
        at[2] + d * 0.66,
      ),
    );
  }
  const shape = carve(
    solid,
    [box.min.toArray(), box.max.toArray()],
    cell,
    seed,
  ).paint(
    (at, normal) => {
      const near = all.reduce((a, b) =>
        a.away(at.x, at.z) < b.away(at.x, at.z) ? a : b,
      );
      return at.y < near.line(at.x, at.z) || normal.y < 0.12
        ? mix(dark, stone, 0.35 + normal.y * 0.6 - normal.x * 0.3)
        : mix(grass, dry, normal.y * 1.5 - 1.1 + random() * 0.34);
    },
    0.035,
    seed,
  );
  return { shape, solid };
}

function mound({ seed, size, at = [0, 0, 0] }: Land, cell: number) {
  const [width, height, depth] = size;
  const lean = (randomFrom(seed)() - 0.5) * 0.5;
  const cliff = Math.min(0.45, 0.12 + (0.55 * cell) / height);
  // The narrower it is, the steeper.
  const power = 1.7 + (height / width) * 2.5;
  const taper = Math.min(0.24, (0.16 * Math.min(width, depth)) / height);
  // From 0 in the middle to 1 at the shore.
  const away = (px: number, pz: number) => {
    const [x, z] = [(px - at[0]) / width, (pz - at[2]) / depth];
    const turn = Math.atan2(z, x);
    return (
      Math.hypot(x, z) *
      2 *
      (1 +
        Math.sin(turn * 3 + seed) * 0.09 +
        Math.sin(turn * 5 + seed * 2.3) * 0.05)
    );
  };
  const wavy = (x: number, y: number, z: number) =>
    bumps(((x - at[0]) / width) * 6, y, ((z - at[2]) / depth) * 3, seed);
  const top = (x: number, z: number) => {
    const r = Math.min(1, away(x - (lean * width) / 6, z));
    return (
      at[1] +
      height *
        (cliff +
          (1 - cliff) * (1 - r ** power) +
          wavy(x, 0, z) * 0.11 * (1 - r / 2))
    );
  };
  const solid: Solid = (x, y, z) =>
    Math.max(
      (y - top(x, z)) * 0.8,
      ((away(x, z) - 1) * Math.min(width, depth)) / 2.2 + (y - at[1]) * taper,
    );
  // On a stack, only the very top has grass.
  const bare = Math.max(cliff, Math.min(0.86, (height / width - 0.5) * 0.5));
  return {
    solid,
    away,
    /** Where the grass starts, up and down along the shore. */
    line: (x: number, z: number) =>
      at[1] + height * bare * (1.05 + wavy(x, 3, z) * 0.45 * (1 - bare)),
  };
}

export const hill = (
  seed: number,
  size: Point,
  options?: Parameters<typeof range>[1],
) => range([{ seed, size }], options).shape;
