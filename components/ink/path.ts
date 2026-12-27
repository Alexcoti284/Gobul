// The pen. A drawing is kept as curves, so that each of its points can be moved
// before it is written again: bent, squashed or with the pulse of a hand.

/** A line drawn without lifting the pen: x and y of where it starts and, for
 *  each curve, of its two handles and its end. */
export type Line = { points: number[]; isClosed: boolean };

const counts: Record<string, number> = {
  M: 2,
  L: 2,
  H: 1,
  V: 1,
  C: 6,
  S: 4,
  Q: 4,
  T: 2,
  A: 7,
  Z: 0,
};

/** The lines of the "d" of a path. */
export function readPath(d: string): Line[] {
  const lines: Line[] = [];
  let line: Line = { points: [], isClosed: false };
  let [x, y] = [0, 0];
  let [handleX, handleY] = [0, 0];
  let before = "";

  const curve = (...to: number[]) => {
    line.points.push(...to);
    [handleX, handleY, x, y] = to.slice(2);
  };
  const straight = (toX: number, toY: number) =>
    curve(
      x + (toX - x) / 3,
      y + (toY - y) / 3,
      x + ((toX - x) * 2) / 3,
      y + ((toY - y) * 2) / 3,
      toX,
      toY,
    );
  // One handle instead of two.
  const bent = (atX: number, atY: number, toX: number, toY: number) => {
    curve(
      x + ((atX - x) * 2) / 3,
      y + ((atY - y) * 2) / 3,
      toX + ((atX - toX) * 2) / 3,
      toY + ((atY - toY) * 2) / 3,
      toX,
      toY,
    );
    [handleX, handleY] = [atX, atY];
  };

  for (const [, letter, rest] of d.matchAll(/([a-z])([^a-z]*)/gi)) {
    const numbers = (rest.match(/-?(?:\d+\.?\d*|\.\d+)/g) ?? []).map(Number);
    const isRelative = letter !== letter.toUpperCase();
    let name = letter.toUpperCase();
    const count = counts[name];

    for (let i = 0; i === 0 || i < numbers.length; i += count) {
      const n = numbers.slice(i, i + count);
      if (isRelative && name === "H") n[0] += x;
      else if (isRelative && name === "V") n[0] += y;
      else if (isRelative)
        // Of an arc, only its last two numbers are a place.
        for (let k = name === "A" ? 5 : 0; k < n.length; k++)
          n[k] += (name === "A" ? k - 5 : k) % 2 ? y : x;

      // S and T go on from the handle before, as in a mirror.
      const goesOn = /[CS]/.test(name) ? /[CS]/ : /[QT]/;
      const [mirrorX, mirrorY] = goesOn.test(before)
        ? [2 * x - handleX, 2 * y - handleY]
        : [x, y];

      if (name === "M") {
        line = { points: [n[0], n[1]], isClosed: false };
        lines.push(line);
        [x, y] = n;
      } else if (name === "L") straight(n[0], n[1]);
      else if (name === "H") straight(n[0], y);
      else if (name === "V") straight(x, n[0]);
      else if (name === "C") curve(...n);
      else if (name === "S") curve(mirrorX, mirrorY, ...n);
      else if (name === "Q") bent(n[0], n[1], n[2], n[3]);
      else if (name === "T") bent(mirrorX, mirrorY, n[0], n[1]);
      else if (name === "A") arc(x, y, n).forEach((part) => curve(...part));
      else {
        const [startX, startY] = line.points;
        if (Math.hypot(startX - x, startY - y) > 0.5) straight(startX, startY);
        line.isClosed = true;
        [x, y] = [startX, startY];
      }
      before = name;
      if (name === "M") name = "L";
      if (count === 0) break;
    }
  }
  return lines;
}

/** An arc of an ellipse as curves of a quarter at most. Ours are never tilted. */
function arc(x: number, y: number, n: number[]) {
  const [, , , isLong, isClockwise, toX, toY] = n;
  let [rx, ry] = n;
  const [halfX, halfY] = [(x - toX) / 2, (y - toY) / 2];
  const missing = Math.hypot(halfX / rx, halfY / ry);
  if (missing > 1) [rx, ry] = [rx * missing, ry * missing];

  const [ux, uy] = [halfX / rx, halfY / ry];
  const length = ux * ux + uy * uy;
  const away =
    Math.sqrt(Math.max(0, 1 / length - 1)) * (isLong === isClockwise ? -1 : 1);
  const [cx, cy] = [
    (x + toX) / 2 + away * uy * rx,
    (y + toY) / 2 - away * ux * ry,
  ];
  const from = Math.atan2((y - cy) / ry, (x - cx) / rx);
  let turn = Math.atan2((toY - cy) / ry, (toX - cx) / rx) - from;
  if (isClockwise && turn <= 0) turn += 2 * Math.PI;
  if (!isClockwise && turn >= 0) turn -= 2 * Math.PI;

  const pieces = Math.ceil(Math.abs(turn) / (Math.PI / 2) - 0.01);
  const step = turn / pieces;
  const handle = (4 / 3) * Math.tan(step / 4);
  return Array.from({ length: pieces }, (_, i) => {
    const [a, b] = [from + i * step, from + (i + 1) * step];
    return [
      cx + rx * (Math.cos(a) - handle * Math.sin(a)),
      cy + ry * (Math.sin(a) + handle * Math.cos(a)),
      cx + rx * (Math.cos(b) + handle * Math.sin(b)),
      cy + ry * (Math.sin(b) - handle * Math.cos(b)),
      cx + rx * Math.cos(b),
      cy + ry * Math.sin(b),
    ];
  });
}

/** The same line in shorter curves, so that a long one can shake too. */
export function splitLine({ points, isClosed }: Line, longest: number): Line {
  const short = points.slice(0, 2);
  for (let i = 0; i + 7 < points.length; i += 6) {
    let [x0, y0, x1, y1, x2, y2] = points.slice(i, i + 6);
    const [x3, y3] = points.slice(i + 6, i + 8);
    const length =
      Math.hypot(x1 - x0, y1 - y0) +
      Math.hypot(x2 - x1, y2 - y1) +
      Math.hypot(x3 - x2, y3 - y2);
    for (
      let left = Math.max(1, Math.round(length / longest));
      left > 1;
      left--
    ) {
      const t = 1 / left;
      const mix = (a: number, b: number) => a + (b - a) * t;
      const [ax, ay] = [mix(x0, x1), mix(y0, y1)];
      const [bx, by] = [mix(x1, x2), mix(y1, y2)];
      const [cx, cy] = [mix(x2, x3), mix(y2, y3)];
      const [dx, dy] = [mix(ax, bx), mix(ay, by)];
      const [ex, ey] = [mix(bx, cx), mix(by, cy)];
      const [fx, fy] = [mix(dx, ex), mix(dy, ey)];
      short.push(ax, ay, dx, dy, fx, fy);
      [x0, y0, x1, y1, x2, y2] = [fx, fy, ex, ey, cx, cy];
    }
    short.push(x1, y1, x2, y2, x3, y3);
  }
  return { points: short, isClosed };
}

/** Moves each point a little, as if someone had drawn it again. It depends on
 *  the place, so two lines that touch still do. */
export function shake({ points, isClosed }: Line, take: number, size: number) {
  const moved = points.slice();
  const a = take * 2.4;
  for (let i = 0; i < points.length; i += 2) {
    const [x, y] = [points[i], points[i + 1]];
    moved[i] +=
      size *
      (0.62 * Math.sin(x * 0.043 + y * 0.029 + a) +
        0.38 * Math.sin(y * 0.097 - x * 0.021 + a * 1.7 + 2));
    moved[i + 1] +=
      size *
      (0.62 * Math.sin(y * 0.047 - x * 0.031 + a * 1.3 + 4) +
        0.38 * Math.sin(x * 0.089 + y * 0.025 + a * 2.1 + 1));
  }
  return { points: moved, isClosed };
}

const round = (value: number) => Math.round(value * 10) / 10;

/** Back to the "d" of a path. */
export function writePath(lines: Line[]) {
  let d = "";
  for (const { points, isClosed } of lines) {
    d += `M${round(points[0])} ${round(points[1])}`;
    if (points.length > 2) d += "C";
    for (let i = 2; i < points.length; i++)
      d += (i > 2 ? " " : "") + round(points[i]);
    if (isClosed) d += "Z";
  }
  return d;
}

type Point = [x: number, y: number];

/** A smooth line through some points. */
export function through(points: Point[], isClosed = false) {
  const { length } = points;
  const at = (i: number) =>
    isClosed
      ? points[(i + length) % length]
      : points[Math.max(0, Math.min(length - 1, i))];
  let d = `M${points[0].map(round).join(" ")}`;
  for (let i = 0; i < (isClosed ? length : length - 1); i++) {
    const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = [
      at(i - 1),
      at(i),
      at(i + 1),
      at(i + 2),
    ];
    const curve = [
      x1 + (x2 - x0) / 6,
      y1 + (y2 - y0) / 6,
      x2 - (x3 - x1) / 6,
      y2 - (y3 - y1) / 6,
      x2,
      y2,
    ];
    d += `C${curve.map(round).join(" ")}`;
  }
  return isClosed ? `${d}Z` : d;
}

/** The two sides of something long, from the points it goes through and how wide
 *  it is in each one. */
export function sides(spine: [...Point, width: number][]) {
  const edge = (side: 1 | -1) =>
    spine.map(([x, y, width], i): Point => {
      const [fromX, fromY] = spine[Math.max(0, i - 1)];
      const [toX, toY] = spine[Math.min(spine.length - 1, i + 1)];
      const half = (side * width) / 2 / Math.hypot(toX - fromX, toY - fromY);
      return [x + (toY - fromY) * half, y - (toX - fromX) * half];
    });
  return [edge(1), edge(-1)];
}

/** A circle or an ellipse, as a line like the rest. */
export const oval = (cx: number, cy: number, rx: number, ry = rx) =>
  `M${cx - rx} ${cy}A${rx} ${ry} 0 0 1 ${cx + rx} ${cy}A${rx} ${ry} 0 0 1 ${cx - rx} ${cy}Z`;
