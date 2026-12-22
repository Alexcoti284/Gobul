// Small drawing kit for the species: flat shapes, no outlines, facing left on a
// 200 x 120 canvas. Every fish is the same few parts with other measurements,
// which is what keeps the 62 drawings looking like one family.

export type Point = [x: number, y: number];

const n = (value: number) => String(Math.round(value * 10) / 10);
const at = ([x, y]: Point) => `${n(x)} ${n(y)}`;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const range = (count: number) =>
  Array.from({ length: count }, (_, i) => (count === 1 ? 0 : i / (count - 1)));

export const shape = (d: string, fill: string, extra = "") =>
  `<path fill="${fill}" d="${d}"${extra}/>`;

export const line = (d: string, stroke: string, width: number, extra = "") =>
  `<path fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${extra}/>`;

export const circle = (x: number, y: number, r: number, fill: string) =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}"/>`;

export const opacity = (value: number) => ` opacity="${value}"`;

// A smooth curve through all the points (Catmull-Rom as Béziers).
export function curve(points: Point[], closed = false) {
  const get = (i: number) =>
    closed
      ? points[(i + points.length) % points.length]
      : points[Math.max(0, Math.min(points.length - 1, i))];
  let d = `M${at(points[0])}`;
  for (let i = 0; i < points.length - (closed ? 0 : 1); i++) {
    const [p0, p1, p2, p3] = [get(i - 1), get(i), get(i + 1), get(i + 2)];
    const c1: Point = [
      p1[0] + (p2[0] - p0[0]) / 6,
      p1[1] + (p2[1] - p0[1]) / 6,
    ];
    const c2: Point = [
      p2[0] - (p3[0] - p1[0]) / 6,
      p2[1] - (p3[1] - p1[1]) / 6,
    ];
    d += `C${at(c1)} ${at(c2)} ${at(p2)}`;
  }
  return closed ? d + "Z" : d;
}

// Rounds the corners of a flat shape by stroking it with its own colour.
const soft = (d: string, fill: string) =>
  shape(
    d,
    fill,
    ` stroke="${fill}" stroke-width="2.5" stroke-linejoin="round"`,
  );

export function eye(x: number, y: number, r: number, iris = "#ffffff") {
  return (
    circle(x, y, r, iris) +
    circle(x - r * 0.12, y, r * 0.62, "#15324a") +
    circle(x - r * 0.36, y - r * 0.28, r * 0.2, "#ffffff")
  );
}

// A band of changing width along a line: eels, tentacles, barbels.
export function ribbon(points: Point[], width: (t: number) => number) {
  const samples: Point[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [p0, p1, p2, p3] = [
      points[Math.max(0, i - 1)],
      points[i],
      points[i + 1],
      points[Math.min(points.length - 1, i + 2)],
    ];
    for (let k = 0; k < 5; k++) {
      const t = k / 5;
      const spline = (a: number, b: number, c: number, d: number) =>
        0.5 *
        (2 * b +
          (c - a) * t +
          (2 * a - 5 * b + 4 * c - d) * t * t +
          (3 * b - a - 3 * c + d) * t * t * t);
      samples.push([
        spline(p0[0], p1[0], p2[0], p3[0]),
        spline(p0[1], p1[1], p2[1], p3[1]),
      ]);
    }
  }
  samples.push(points[points.length - 1]);

  const side = (sign: 1 | -1) =>
    samples.map(([x, y], i): Point => {
      const [ax, ay] = samples[Math.max(0, i - 1)];
      const [bx, by] = samples[Math.min(samples.length - 1, i + 1)];
      const length = Math.hypot(bx - ax, by - ay) || 1;
      const t = i / (samples.length - 1);
      const w = width(t) / 2;
      return [
        x - ((by - ay) / length) * w * sign,
        y + ((bx - ax) / length) * w * sign,
      ];
    });

  return {
    path: curve([...side(1), ...side(-1).reverse()], true),
    side,
    samples,
  };
}

// start and end along the body (0 snout, 1 tail) and height
type Fin = {
  from: number;
  to: number;
  height: number;
  shape?: "high" | "even" | "round" | "rear";
  spines?: number;
  lean?: number;
  color?: string;
};

type Tail = {
  kind: "fork" | "moon" | "flat" | "round";
  span: number; // half of its height
  length: number;
  color?: string;
};

export type FishOptions = {
  length: number;
  height: number;
  deepest?: number; // where it is deepest: 0 snout, 1 tail
  belly?: number; // share of the height below the axis
  snout?: number; // 0 pointed, 1 blunt
  tip?: number; // how far below the axis the snout is
  stalk?: number; // height where the tail starts
  dx?: number;
  colors: [back: string, side: string, belly: string];
  backTo?: number; // how far down the back colour goes
  bellyFrom?: number;
  fins: string;
  tail: Tail;
  dorsal: Fin[];
  anal: Fin[];
  pelvic?: { at: number; length: number; color?: string };
  pectoral?: { at: number; length: number; y?: number; color?: string };
  eye: { at: number; y?: number; size: number; iris?: string };
  mouth?: { length: number; drop?: number; color?: string };
  behind?: (fish: Fish) => string;
  marks?: (fish: Fish) => string; // painted on the body, never outside of it
  front?: (fish: Fish) => string;
};

export type Fish = {
  x: (t: number) => number;
  top: (t: number) => number;
  bottom: (t: number) => number;
  y: (t: number, share: number) => number; // share: 0 back, 1 belly
  axis: number;
  end: number;
  band: (
    from: number,
    to: number,
    fill: string,
    start?: number,
    end?: number,
    extra?: string,
  ) => string;
  stripe: (
    share: number,
    stroke: string,
    width: number,
    start?: number,
    end?: number,
    extra?: string,
  ) => string;
  bars: (
    places: number[],
    width: number,
    fill: string,
    options?: { from?: number; to?: number; bend?: number; extra?: string },
  ) => string;
  spots: (
    count: number,
    radius: number,
    fill: string,
    options?: {
      from?: number;
      to?: number;
      start?: number;
      end?: number;
      seed?: number;
      extra?: string;
    },
  ) => string;
};

const bezier = (p: [number, number, number, number], t: number) => {
  const s = 1 - t;
  return (
    s * s * s * p[0] +
    3 * s * s * t * p[1] +
    3 * s * t * t * p[2] +
    t * t * t * p[3]
  );
};

export function drawFish(options: FishOptions) {
  const {
    length,
    height,
    deepest = 0.38,
    belly = 0.5,
    snout = 0.5,
    tip = 0,
    stalk = height * 0.2,
    dx = 0,
    colors: [back, side, light],
    backTo = 0.34,
    bellyFrom = 0.72,
    fins,
    tail,
  } = options;

  const axis = 60;
  const start = 100 + dx - (length + tail.length) / 2;
  const nose = height * 0.03 + 1.6 + snout; // nothing ends in a needle
  const end = start + length;
  const deep = start + length * deepest;

  // Outline of the back and of the belly: snout -> deepest point -> tail.
  const edge = (sign: -1 | 1, depth: number) => {
    const y0 = axis + tip + sign * nose;
    const yDeep = axis + sign * depth;
    const yEnd = axis + (sign * stalk) / 2;
    const toDeep = deep - start;
    const toEnd = end - deep;
    const head = yDeep - y0;
    const curves = [
      [
        [start, y0],
        [
          start + (1 - snout) * 0.45 * toDeep,
          y0 + (0.12 + 0.55 * snout) * head,
        ],
        [deep - 0.45 * toDeep, yDeep],
        [deep, yDeep],
      ],
      [
        [deep, yDeep],
        [deep + 0.42 * toEnd, yDeep],
        [end - 0.4 * toEnd, yEnd + sign * depth * 0.1],
        [end, yEnd],
      ],
    ] as [Point, Point, Point, Point][];
    const samples = curves.flatMap((c) =>
      range(40).map((t): Point => [
        bezier([c[0][0], c[1][0], c[2][0], c[3][0]], t),
        bezier([c[0][1], c[1][1], c[2][1], c[3][1]], t),
      ]),
    );
    const yAt = (x: number) => {
      const i = samples.findIndex(([sx]) => sx >= x);
      if (i <= 0) return samples[i === 0 ? 0 : samples.length - 1][1];
      const [a, b] = [samples[i - 1], samples[i]];
      return lerp(a[1], b[1], b[0] === a[0] ? 0 : (x - a[0]) / (b[0] - a[0]));
    };
    return { curves, yAt };
  };
  const upper = edge(-1, height * (1 - belly));
  const lower = edge(1, height * belly);

  const x = (t: number) => start + length * t;
  const top = (t: number) => upper.yAt(x(t));
  const bottom = (t: number) => lower.yAt(x(t));
  const yShare = (t: number, share: number) => lerp(top(t), bottom(t), share);

  const c = ([, p1, p2, p3]: Point[]) => `C${at(p1)} ${at(p2)} ${at(p3)}`;
  const reverse = ([p0, p1, p2, p3]: Point[]) => [p3, p2, p1, p0];
  const body =
    `M${at(upper.curves[0][0])}` +
    upper.curves.map(c).join("") +
    `Q${n(end + stalk * 0.5)} ${n(axis)} ${at(lower.curves[1][3])}` +
    [...lower.curves].reverse().map(reverse).map(c).join("") +
    `Q${n(start - nose * 1.5)} ${n(axis + tip)} ${at(upper.curves[0][0])}Z`;

  const along = (from: number, to: number, share: number, count = 14) =>
    range(count).map((u): Point => {
      const t = lerp(from, to, u);
      return [x(t), yShare(t, share)];
    });

  const fish: Fish = {
    x,
    top,
    bottom,
    y: yShare,
    axis,
    end,
    // From beyond the snout to beyond the tail; the outline trims it.
    band: (from, to, fill, a = -0.08, b = 1.1, extra) =>
      shape(
        `${curve(along(a, b, from))}L${curve(along(a, b, to).reverse()).slice(1)}Z`,
        fill,
        extra,
      ),
    stripe: (share, stroke, width, a = 0.1, b = 1, extra) =>
      line(curve(along(a, b, share, 9)), stroke, width, extra),
    bars: (
      places,
      width,
      fill,
      { from = -0.1, to = 1.1, bend = 3, extra } = {},
    ) =>
      places
        .map((t) => {
          const [cx, y0, y1] = [x(t), yShare(t, from), yShare(t, to)];
          const w = width / 2;
          return shape(
            `M${n(cx - w)} ${n(y0)}Q${n(cx - w - bend)} ${n((y0 + y1) / 2)} ${n(cx - w * 0.5)} ${n(y1)}L${n(cx + w * 0.5)} ${n(y1)}Q${n(cx + w - bend)} ${n((y0 + y1) / 2)} ${n(cx + w)} ${n(y0)}Z`,
            fill,
            extra,
          );
        })
        .join(""),
    spots: (
      count,
      radius,
      fill,
      {
        from = 0.1,
        to = 0.7,
        start: a = 0.2,
        end: b = 0.95,
        seed = 1,
        extra = "",
      } = {},
    ) => {
      // The golden ratio spreads them evenly without looking like a grid.
      const dots = Array.from({ length: count }, (_, i) => {
        const u = (i + 0.5) / count;
        const v = ((i + seed) * 0.618034) % 1;
        const t = lerp(a, b, u);
        const r = radius * (0.75 + 0.5 * (((i + seed) * 0.381966) % 1));
        return circle(x(t), yShare(t, lerp(from, to, v)), r, fill);
      }).join("");
      return extra ? `<g${extra}>${dots}</g>` : dots;
    },
  };

  const heights = {
    high: (u: number) =>
      Math.min(1, u * 6) * (1 - u * 0.72) * Math.min(1, (1 - u) * 5),
    even: (u: number) => Math.min(1, u * 5) * Math.min(1, (1 - u) * 5),
    round: (u: number) =>
      Math.sin(Math.PI * Math.min(1, u * 0.95 + 0.05)) ** 0.7,
    rear: (u: number) =>
      0.45 + 0.55 * Math.min(1, u * 1.35) * (u > 0.9 ? 0.86 : 1),
  };
  const drawFin = (fin: Fin, edgeAt: (t: number) => number, sign: -1 | 1) => {
    const profile = heights[fin.shape ?? "even"];
    const lean = fin.lean ?? 0.35;
    const tipAt = (u: number, scale = 1): Point => {
      const t = lerp(fin.from, fin.to, u);
      const h = fin.height * profile(u) * scale;
      return [x(t) + h * lean, edgeAt(t) + sign * h];
    };
    const outer = fin.spines
      ? range(fin.spines).flatMap((u, i) =>
          i === 0
            ? [tipAt(0.03)]
            : [tipAt(u - 0.55 / fin.spines!, 0.74), tipAt(u)],
        )
      : range(12).map((u) => tipAt(u));
    const base = range(12).map((u): Point => {
      const t = lerp(fin.from, fin.to, u);
      return [x(t), edgeAt(t) - sign * 4];
    });
    const start = `M${base.map(at).join("L")}`;
    const rim = outer.reverse();
    return soft(
      fin.spines
        ? `${start}L${rim.map(at).join("L")}Z`
        : `${start}L${curve(rim).slice(1)}Z`,
      fin.color ?? fins,
    );
  };

  const tailShape = () => {
    const { kind, span, length: l } = tail;
    const s = stalk / 2;
    const r = kind === "moon" ? 0.24 : 0.48;
    const X = (t: number) => end + l * t;
    if (kind === "round") {
      return `M${n(end - 6)} ${n(axis - s)}C${n(X(0.3))} ${n(axis - s)} ${n(X(0.45))} ${n(axis - span)} ${n(X(0.72))} ${n(axis - span)}C${n(X(1.14))} ${n(axis - span * 0.9)} ${n(X(1.14))} ${n(axis + span * 0.9)} ${n(X(0.72))} ${n(axis + span)}C${n(X(0.45))} ${n(axis + span)} ${n(X(0.3))} ${n(axis + s)} ${n(end - 6)} ${n(axis + s)}Z`;
    }
    const lobe = (sign: -1 | 1) => {
      const tipPoint = `${n(X(1))} ${n(axis + sign * span)}`;
      return sign === -1
        ? `C${n(X(0.22))} ${n(axis - s)} ${n(X(0.5))} ${n(axis - span * 0.86)} ${tipPoint}Q${n(X(kind === "moon" ? 0.42 : 0.7))} ${n(axis - span * 0.42)} ${n(X(r))} ${n(axis)}`
        : `Q${n(X(kind === "moon" ? 0.42 : 0.7))} ${n(axis + span * 0.42)} ${tipPoint}C${n(X(0.5))} ${n(axis + span * 0.86)} ${n(X(0.22))} ${n(axis + s)} ${n(end - 6)} ${n(axis + s)}Z`;
    };
    if (kind === "flat") {
      return `M${n(end - 6)} ${n(axis - s)}C${n(X(0.22))} ${n(axis - s)} ${n(X(0.5))} ${n(axis - span * 0.86)} ${n(X(1))} ${n(axis - span)}Q${n(X(0.8))} ${n(axis)} ${n(X(1))} ${n(axis + span)}C${n(X(0.5))} ${n(axis + span * 0.86)} ${n(X(0.22))} ${n(axis + s)} ${n(end - 6)} ${n(axis + s)}Z`;
    }
    return `M${n(end - 6)} ${n(axis - s)}${lobe(-1)}${lobe(1)}`;
  };

  const leaf = (
    px: number,
    py: number,
    l: number,
    fill: string,
    tilt: number,
  ) =>
    shape(
      `M0 0C${n(l * 0.3)} ${n(-l * 0.34)} ${n(l)} ${n(-l * 0.2)} ${n(l)} ${n(l * 0.08)}C${n(l * 0.86)} ${n(l * 0.36)} ${n(l * 0.2)} ${n(l * 0.26)} 0 0Z`,
      fill,
      ` transform="translate(${n(px)} ${n(py)}) rotate(${tilt})"`,
    );

  const { pelvic, pectoral, mouth } = options;
  const eyeX = x(options.eye.at);
  const eyeY = yShare(options.eye.at, options.eye.y ?? 0.36);
  const mouthY = axis + tip;

  return [
    options.behind?.(fish) ?? "",
    shape(
      tailShape(),
      tail.color ?? fins,
      ` stroke="${tail.color ?? fins}" stroke-width="2" stroke-linejoin="round"`,
    ),
    ...options.dorsal.map((fin) => drawFin(fin, top, -1)),
    ...options.anal.map((fin) => drawFin(fin, bottom, 1)),
    pelvic
      ? leaf(
          x(pelvic.at),
          bottom(pelvic.at) - 3,
          pelvic.length,
          pelvic.color ?? fins,
          48,
        )
      : "",
    `<clipPath id="b"><path d="${body}"/></clipPath>`,
    shape(body, side),
    `<g clip-path="url(#b)">`,
    fish.band(-0.1, backTo, back),
    fish.band(bellyFrom, 1.1, light),
    options.marks?.(fish) ?? "",
    mouth
      ? line(
          `M${n(start - nose)} ${n(mouthY + 0.5)}Q${n(start + mouth.length * 0.6)} ${n(mouthY + 0.5)} ${n(start + mouth.length)} ${n(mouthY + (mouth.drop ?? 3))}`,
          mouth.color ?? "#15324a",
          1.8,
          opacity(0.55),
        )
      : "",
    "</g>",
    pectoral
      ? leaf(
          x(pectoral.at),
          yShare(pectoral.at, pectoral.y ?? 0.6),
          pectoral.length,
          pectoral.color ?? fins,
          14,
        )
      : "",
    options.front?.(fish) ?? "",
    eye(eyeX, eyeY, options.eye.size, options.eye.iris),
  ].join("");
}

export const svg = (content: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 120">${content}</svg>\n`;
