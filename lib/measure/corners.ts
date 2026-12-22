import { distance, type Point, type Quad } from "./geometry";

export type Photo = { data: Uint8ClampedArray; width: number; height: number };

type Line = { x: number; y: number; dx: number; dy: number };

// Writes the colour at a point between pixels as the k-th of `out`.
function readColor(
  { data, width, height }: Photo,
  x: number,
  y: number,
  out: Float32Array,
  k: number,
) {
  const left = Math.min(Math.max(Math.floor(x), 0), width - 2);
  const top = Math.min(Math.max(Math.floor(y), 0), height - 2);
  const [u, v] = [x - left, y - top];
  const i = 4 * (top * width + left);
  const below = i + 4 * width;
  for (let c = 0; c < 3; c++) {
    out[3 * k + c] =
      (data[i + c] * (1 - u) + data[i + 4 + c] * u) * (1 - v) +
      (data[below + c] * (1 - u) + data[below + 4 + c] * u) * v;
  }
}

const median = (values: number[]) =>
  [...values].sort((a, b) => a - b)[values.length >> 1];

// Walks from inside the reference outwards at many points of one side, notes
// where the colour stops being the one inside, and fits a line to them. The
// corners are left out: cards have them rounded.
function fitSide(
  photo: Photo,
  from: Point,
  to: Point,
  reach: number,
  step: number,
  gamma: number,
) {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  const [nx, ny] = [(to.y - from.y) / length, (from.x - to.x) / length];
  const count = Math.round(Math.min(80, Math.max(8, length / 4)) / step);
  const steps = Math.round((2 * reach) / step);
  const inner = Math.round(steps / 4);
  const colors = new Float32Array(3 * (steps + 1));
  const change = new Float32Array(steps + 3);

  let points: Point[] = [];
  for (let i = 0; i < count; i++) {
    const t = 0.1 + (0.8 * i) / (count - 1);
    const x = from.x + (to.x - from.x) * t;
    const y = from.y + (to.y - from.y) * t;
    const inside = [0, 0, 0];
    for (let k = 0; k <= steps; k++) {
      const s = k * step - reach;
      readColor(photo, x + nx * s, y + ny * s, colors, k);
      if (k < inner) {
        for (let c = 0; c < 3; c++) inside[c] += colors[3 * k + c] / inner;
      }
    }
    for (let k = 0; k <= steps; k++) {
      const [dr, dg, db] = inside.map((v, c) => colors[3 * k + c] - v);
      change[k] = Math.sqrt(dr * dr + dg * dg + db * db);
    }
    // The first clear change and, from there, the top of that step. The edge
    // is halfway up.
    let k = change.findIndex((v) => v > 24);
    if (k < inner) continue;
    while (Math.max(change[k + 1], change[k + 2]) > change[k]) k++;
    const heightAt = (k: number) =>
      Math.hypot(
        ...inside.map((v, c) => colors[3 * k + c] ** gamma - v ** gamma),
      );
    const half = heightAt(k) / 2;
    while (k > 0 && heightAt(k) > half) k--;
    const rest = (half - heightAt(k)) / (heightAt(k + 1) - heightAt(k));
    const s = (k + rest) * step - reach;
    points.push({ x: x + nx * s, y: y + ny * s });
  }

  // Least squares, repeated without the points that stray from the line.
  let line: Line | null = null;
  let spread = Infinity;
  for (let round = 0; round < 6 && points.length >= 8; round++) {
    const x = points.reduce((sum, p) => sum + p.x, 0) / points.length;
    const y = points.reduce((sum, p) => sum + p.y, 0) / points.length;
    let [xx, xy, yy] = [0, 0, 0];
    for (const p of points) {
      xx += (p.x - x) ** 2;
      xy += (p.x - x) * (p.y - y);
      yy += (p.y - y) ** 2;
    }
    const angle = Math.atan2(2 * xy, xx - yy) / 2;
    const [dx, dy] = [Math.cos(angle), Math.sin(angle)];
    line = { x, y, dx, dy };
    const off = points.map((p) => Math.abs((p.x - x) * dy - (p.y - y) * dx));
    spread = 1.48 * median(off);
    const limit = Math.max(0.4, 2 * spread);
    points = points.filter((_, i) => off[i] <= limit);
  }
  return { line, spread, support: points.length / count };
}

function cross(a: Line, b: Line): Point {
  const k =
    ((b.x - a.x) * b.dy - (b.y - a.y) * b.dx) / (a.dx * b.dy - a.dy * b.dx);
  return { x: a.x + k * a.dx, y: a.y + k * a.dy };
}

// Moves the corners of a square or a card to where its straight sides cross,
// with a precision well below one pixel. Null if a side is not clear. The
// corners must come clockwise, so that "outwards" is known. `gamma` turns the
// values of the photo into light before placing the edges.
export function refineCorners(photo: Photo, corners: Quad, gamma = 1) {
  let quad = corners;
  let support: number[] = [];
  // First a quick and wide look, then a precise one.
  for (const [share, step] of [
    [0.075, 1],
    [0.04, 0.5],
  ]) {
    const ends = quad.map((from, i) => [from, quad[(i + 1) % 4]]);
    // About 4 mm of a card: what is printed on it usually stays farther in.
    const short = Math.min(...ends.map(([a, b]) => distance(a, b)));
    const reach = Math.min(16, Math.max(3, share * short));
    const lines: Line[] = [];
    support = [];
    for (const [from, to] of ends) {
      const side = fitSide(photo, from, to, reach, step, gamma);
      if (!side.line || side.spread > 1.5) return null;
      lines.push(side.line);
      support.push(side.support);
    }
    quad = lines.map((line, i) => cross(lines[(i + 3) % 4], line)) as Quad;
  }
  // The share of each side that lies on its line: the worst and the average.
  return {
    corners: quad,
    support: Math.min(...support),
    total: support.reduce((sum, v) => sum + v, 0) / 4,
  };
}

// Whether the line of a side goes on past one of its corners, with the colour
// of the card still at one side of it and not at the other. Then it is part of
// something larger: a sheet of paper, a checked cloth…
export function isPartOfMore(photo: Photo, corners: Quad) {
  const colors = new Float32Array(9);
  const areAlike = (a: number, b: number) =>
    Math.hypot(...[0, 1, 2].map((c) => colors[3 * a + c] - colors[3 * b + c])) <
    28;
  const goesOn = (from: Point, corner: Point, inwards: 1 | -1) => {
    const length = distance(from, corner);
    const dx = (corner.x - from.x) / length;
    const dy = (corner.y - from.y) / length;
    const off = inwards * Math.max(3, 0.03 * length);
    let count = 0;
    for (let i = 0; i < 8; i++) {
      const s = (0.06 + 0.015 * i) * length;
      for (const [k, [along, across]] of [
        [-s, off], // inside the card, before the corner
        [s, off],
        [s, -off],
      ].entries()) {
        const x = corner.x + dx * along - dy * across;
        const y = corner.y + dy * along + dx * across;
        readColor(photo, x, y, colors, k);
      }
      if (areAlike(0, 1) !== areAlike(0, 2) && !areAlike(1, 2)) count++;
    }
    return count >= 6;
  };
  return corners.some((corner, i) => {
    const next = corners[(i + 1) % 4];
    return goesOn(corner, next, 1) || goesOn(next, corner, -1);
  });
}
