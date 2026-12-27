// The kit that draws the species as if they belonged with the characters: flat
// colours, the same thick line, big eyes and the pulse of a hand. They face
// left on a canvas of 200 x 120. Every fish is the same few parts with other
// measurements, which is what makes one family of all of them.
import {
  oval,
  readPath,
  shake,
  sides,
  splitLine,
  through,
  writePath,
} from "../../components/ink/path";

export type Point = [x: number, y: number];

export const ink = "#0f2836"; // --color-deep
const LINE = 5.4; // the same as in the characters, for the size they have here
const DETAIL = 3.4; // gills, folds and the rays of a fin

const n = (value: number) => String(Math.round(value * 10) / 10);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Numbers from one to another, both included. */
export const every = (from: number, to: number, count: number) =>
  Array.from({ length: count }, (_, i) =>
    count === 1 ? (from + to) / 2 : lerp(from, to, i / (count - 1)),
  );

/** A patch of colour, with no line around. */
export const flat = (d: string, fill: string, opacity = 1) =>
  `<path fill="${fill}"${opacity < 1 ? ` opacity="${opacity}"` : ""} d="${d}"/>`;

export const line = (d: string, stroke = ink, width = DETAIL, opacity = 1) =>
  `<path fill="none" stroke="${stroke}" stroke-width="${width}"${opacity < 1 ? ` opacity="${opacity}"` : ""} d="${d}"/>`;

/** Something with its line around. */
export const shape = (d: string, fill: string, width = LINE) =>
  `<path fill="${fill}" stroke="${ink}" stroke-width="${width}" d="${d}"/>`;

/** Barbels are only a line, like the whiskers of Gobul. */
export const barbel = (points: Point[], width = 4.4) =>
  line(through(points), ink, width);

export const dot = (x: number, y: number, r: number, fill: string) =>
  flat(oval(x, y, r), fill);

/** Something long whose width changes, like an arm or an eel. */
export function ribbon(spine: [...Point, width: number][]) {
  const [back, belly] = sides(spine);
  return through([...back, ...belly.reverse()], true);
}

/** Something that moves on its own when the drawing is alive. */
export const part = (
  name: string,
  [x, y]: Point,
  content: string,
  gaze?: number, // how much it follows the mouse
) =>
  `<g data-part="${name}" data-at="${n(x)} ${n(y)}"${gaze ? ` data-gaze="${gaze}"` : ""}>${content}</g>`;

/** How it looks at things, which is all in the lid: where it cuts the eye on
 *  its front and on its back, from -1, the top, to 1. */
const moods = {
  wide: undefined,
  calm: [-0.42, -0.42],
  cross: [0.02, -0.72],
  shy: [-0.72, -0.02],
  sleepy: [-0.06, -0.06],
} as const;

export type Mood = keyof typeof moods;

export function eye(
  [x, y]: Point,
  r: number,
  {
    mood = "wide",
    lid,
    iris = "#ffffff",
  }: { mood?: Mood; lid: string; iris?: string },
) {
  const cut = moods[mood];
  const ring = Math.min(4.2, r * 0.48);
  const on = (height: number, side: -1 | 1) =>
    `${n(x + side * r * Math.sqrt(1 - height * height))} ${n(y + r * height)}`;
  const pupil: Point = [x - r * 0.2, y + r * (cut ? 0.2 : 0.06)];
  const open =
    flat(oval(x, y, r), iris) +
    part(
      "pupil",
      pupil,
      dot(...pupil, r * 0.54, ink) +
        dot(pupil[0] - r * 0.12, pupil[1] - r * 0.22, r * 0.2, "#ffffff"),
      2,
    ) +
    (cut
      ? flat(
          `M${on(cut[0], -1)}A${n(r)} ${n(r)} 0 0 1 ${on(cut[1], 1)}Z`,
          lid,
        ) + line(`M${on(cut[0], -1)}L${on(cut[1], 1)}`, ink, ring)
      : "") +
    line(oval(x, y, r), ink, ring);
  const shut =
    flat(oval(x, y, r), lid) +
    line(
      `M${n(x - r)} ${n(y)}Q${n(x)} ${n(y + r * 0.9)} ${n(x + r)} ${n(y)}`,
      ink,
      ring,
    );
  return (
    `<g data-look="eye" data-name="open" data-usual="open">${open}</g>` +
    `<g data-look="eye" data-name="shut" data-usual="open" style="display:none">${shut}</g>`
  );
}

// From and to along the body, 0 at the snout and 1 at the tail, and its height.
type Fin = {
  from: number;
  to: number;
  height: number;
  shape?: "high" | "even" | "round";
  spines?: number;
  lean?: number;
  color?: string;
};

type Tail = {
  kind: "fork" | "moon" | "flat" | "round";
  span: number; // half of its height
  length: number;
  color?: string;
  tips?: string; // the colour of its two ends
};

export type FishOptions = {
  length: number;
  height: number;
  deepest?: number; // where it is deepest: 0 snout, 1 tail
  belly?: number; // share of the height below the axis
  snout?: number; // 0 pointed, 1 blunt
  tip?: number; // how far below the axis the snout is
  stalk?: number; // height where the tail starts
  colors: [back: string, side: string, belly: string];
  backTo?: number; // how far down the back colour goes
  bellyFrom?: number;
  fins: string;
  tail: Tail;
  dorsal: Fin[];
  anal: Fin[];
  pelvic?: { at: number; length: number; color?: string };
  pectoral?: { at: number; length: number; y?: number; color?: string };
  eye: { at: number; y?: number; size: number; iris?: string; lid?: string };
  mood?: Mood;
  mouth?: { length: number; drop?: number }; // up at its end, it smiles
  behind?: (fish: Fish) => string;
  marks?: (fish: Fish) => string; // painted on the body, never outside of it
  front?: (fish: Fish) => string;
};

export type Fish = ReturnType<typeof shapeOf>;

const bezier = (p: number[], t: number) => {
  const s = 1 - t;
  return (
    s * s * s * p[0] +
    3 * s * s * t * p[1] +
    3 * s * t * t * p[2] +
    t * t * t * p[3]
  );
};

/** The outline of a body and how to find a place on it. */
function shapeOf({
  length,
  height,
  deepest = 0.38,
  belly = 0.5,
  snout = 0.5,
  tip = 0,
  stalk = height * 0.22,
}: FishOptions) {
  const axis = 60;
  const start = 100 - length / 2;
  const nose = height * 0.07 + 2.5 + snout * 3;
  const end = start + length;
  const deep = start + length * deepest;

  // The back and the belly: snout, deepest point and tail.
  const edge = (sign: -1 | 1, depth: number) => {
    const y0 = axis + tip + sign * nose;
    const yDeep = axis + sign * depth;
    const yEnd = axis + (sign * stalk) / 2;
    const toDeep = deep - start;
    const toEnd = end - deep;
    const curves: Point[][] = [
      [
        [start, y0],
        [
          start + (1 - snout) * 0.4 * toDeep,
          y0 + (0.2 + 0.55 * snout) * (yDeep - y0),
        ],
        [deep - 0.5 * toDeep, yDeep],
        [deep, yDeep],
      ],
      [
        [deep, yDeep],
        [deep + 0.45 * toEnd, yDeep],
        [end - 0.36 * toEnd, yEnd + sign * depth * 0.06],
        [end, yEnd],
      ],
    ];
    const samples = curves.flatMap((c) =>
      every(0, 1, 40).map((t): Point => [
        bezier(
          c.map(([x]) => x),
          t,
        ),
        bezier(
          c.map(([, y]) => y),
          t,
        ),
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
  const y = (t: number, share: number) => lerp(top(t), bottom(t), share);

  const at = ([px, py]: Point) => `${n(px)} ${n(py)}`;
  const c = ([, ...points]: Point[]) => `C${points.map(at).join(" ")}`;
  const body =
    `M${at(upper.curves[0][0])}${upper.curves.map(c).join("")}` +
    `Q${n(end + stalk * 0.5)} ${axis} ${at(lower.curves[1][3])}` +
    lower.curves
      .toReversed()
      .map((points) => c(points.toReversed()))
      .join("") +
    `Q${n(start - nose * 1.2)} ${n(axis + tip)} ${at(upper.curves[0][0])}Z`;

  const along = (from: number, to: number, share: number, count = 10) =>
    every(from, to, count).map((t): Point => [x(t), y(t, share)]);

  return {
    body,
    x,
    top,
    bottom,
    /** Down from the back, 0, to the belly, 1. */
    y,
    axis,
    end,
    lip: [start - nose * 0.6, axis + tip] as Point,

    // From beyond the snout to beyond the tail; the outline trims it.
    band: (from: number, to: number, fill: string, a = -0.08, b = 1.1) =>
      flat(
        `${through(along(a, b, from))}L${through(along(a, b, to).reverse()).slice(1)}Z`,
        fill,
      ),
    stripe: (
      share: number,
      stroke: string,
      width: number,
      a = 0.1,
      b = 1,
      opacity = 1,
    ) => line(through(along(a, b, share, 7)), stroke, width, opacity),
    /** Across, narrower towards the belly. */
    bars: (
      places: number[],
      width: number,
      fill: string,
      { from = -0.1, to = 1.1, bend = 3 } = {},
    ) =>
      places
        .map((t) => {
          const [cx, y0, y1] = [x(t), y(t, from), y(t, to)];
          const [w, middle] = [width / 2, (y0 + y1) / 2];
          return flat(
            `M${n(cx - w)} ${n(y0)}Q${n(cx - w - bend)} ${n(middle)} ${n(cx - w * 0.4)} ${n(y1)}Q${n(cx)} ${n(y1 + w * 0.8)} ${n(cx + w * 0.4)} ${n(y1)}Q${n(cx + w - bend)} ${n(middle)} ${n(cx + w)} ${n(y0)}Z`,
            fill,
          );
        })
        .join(""),
    spots: (
      count: number,
      radius: number,
      fill: string,
      { from = 0.1, to = 0.7, start: a = 0.2, end: b = 0.95, seed = 1 } = {},
    ) =>
      // The golden ratio spreads them evenly without looking like a grid.
      every(0.5 / count, 1 - 0.5 / count, count)
        .map((u, i) => {
          const t = lerp(a, b, u);
          const share = lerp(from, to, ((i + seed) * 0.618034) % 1);
          const r = radius * (0.75 + 0.5 * (((i + seed) * 0.381966) % 1));
          return dot(x(t), y(t, share), r, fill);
        })
        .join(""),
    /** The fold behind the head. */
    gill: (at: number, colour = ink) =>
      line(
        `M${n(x(at - 0.01))} ${n(y(at, 0.27))}Q${n(x(at + 0.06))} ${n(y(at, 0.54))} ${n(x(at - 0.03))} ${n(y(at, 0.82))}`,
        colour,
      ),
  };
}

// Each fin, in a square of 1 x 1 that is later laid along the body.
const outlines: Record<NonNullable<Fin["shape"]>, string> = {
  high: "M0 -.3C.06 .5 .22 1 .52 1C.78 1 .66 .46 1 .06L1 -.3Z",
  even: "M0 -.3C0 .7 .03 1 .14 1L.88 1C.98 1 1 .7 1 -.3Z",
  round: "M0 -.3C0 .6 .16 1 .5 1C.9 1 1.08 .6 1 -.3Z",
};

/** A fin with spines: each one goes up straight and its skin falls behind. */
function spiny(count: number, isHigh: boolean) {
  const step = 1 / count;
  return (
    "M0 -.3" +
    every(0, 1 - step, count)
      .map((u, i) => {
        const peak = isHigh
          ? lerp(1, 0.72, i / Math.max(1, count - 1))
          : i === 0 || i === count - 1
            ? 0.86
            : 1;
        return `L${u + step * 0.4} ${peak}Q${u + step * 0.6} ${peak * 0.6} ${u + step} ${peak * 0.5}`;
      })
      .join("") +
    "L1 -.3Z"
  );
}

export function drawFish(options: FishOptions) {
  const fish = shapeOf(options);
  const { x, y, top, bottom, axis, end, lip } = fish;
  const {
    height,
    stalk = height * 0.22,
    colors: [back, side, light],
    backTo = 0.34,
    bellyFrom = 0.72,
    fins,
    tail,
    pelvic,
    pectoral,
    mouth,
  } = options;

  const fin = (
    { from, to, height: high, shape: kind = "even", ...rest }: Fin,
    sign: -1 | 1,
  ) => {
    const { spines, lean = 0.35, color = fins } = rest;
    const at = (u: number, share: number): Point => {
      const t = lerp(from, to, u);
      const h = high * share;
      return [x(t) + h * lean, (sign < 0 ? top : bottom)(t) + sign * h];
    };
    const outline = readPath(
      spines ? spiny(spines, kind === "high") : outlines[kind],
    )
      .map((each) => splitLine(each, 0.3))
      .map(({ points, isClosed }) => ({
        points: points.flatMap((u, i) => (i % 2 ? [] : at(u, points[i + 1]))),
        isClosed,
      }));
    // A line or two inside, unless it is too small for them.
    const wide = x(to) - x(from);
    const rays = spines || high < 15 || wide < 22 ? 0 : wide < 40 ? 1 : 3;
    return (
      shape(writePath(outline), color) +
      every(rays > 1 ? 0.3 : 0.42, rays > 1 ? 0.7 : 0.42, rays)
        .map((u) => {
          const reach = kind === "high" ? 0.86 - u * 0.6 : 0.6;
          return line(
            `M${at(u, 0.22).map(n).join(" ")}L${at(u, reach).map(n).join(" ")}`,
          );
        })
        .join("")
    );
  };

  const drawTail = () => {
    const { kind, span, length, color = fins, tips } = tail;
    const s = stalk / 2;
    const X = (t: number) => n(end + length * t);
    const Y = (value: number) => n(axis + value);
    const root = `M${X(-0.2)} ${Y(-s)}`;
    const ray = (sign: -1 | 1) =>
      line(
        `M${X(0.34)} ${Y(sign * span * 0.24)}L${X(0.62)} ${Y(sign * span * 0.52)}`,
      );
    if (kind === "round")
      return (
        shape(
          `${root}C${X(0.25)} ${Y(-s)} ${X(0.4)} ${Y(-span)} ${X(0.68)} ${Y(-span)}C${X(1.12)} ${Y(-span * 0.9)} ${X(1.12)} ${Y(span * 0.9)} ${X(0.68)} ${Y(span)}C${X(0.4)} ${Y(span)} ${X(0.25)} ${Y(s)} ${X(-0.2)} ${Y(s)}Z`,
          color,
        ) +
        [-0.42, 0, 0.42]
          .map((place) =>
            line(
              `M${X(0.42)} ${Y(place * span)}L${X(0.72)} ${Y(place * span * 1.2)}`,
            ),
          )
          .join("")
      );
    // How deep the middle comes in, and how it goes there from each tip.
    const [notch, way] = {
      fork: [0.5, 0.76],
      moon: [0.42, 0.66],
      flat: [0.86, 0.9],
    }[kind];
    const outline = `${root}C${X(0.2)} ${Y(-s)} ${X(0.42)} ${Y(-span)} ${X(0.92)} ${Y(-span)}Q${X(1.06)} ${Y(-span * 0.92)} ${X(0.94)} ${Y(-span * 0.74)}Q${X(way)} ${Y(-span * 0.36)} ${X(notch)} ${Y(0)}Q${X(way)} ${Y(span * 0.36)} ${X(0.94)} ${Y(span * 0.74)}Q${X(1.06)} ${Y(span * 0.92)} ${X(0.92)} ${Y(span)}C${X(0.42)} ${Y(span)} ${X(0.2)} ${Y(s)} ${X(-0.2)} ${Y(s)}Z`;
    return (
      flat(outline, color) +
      (tips
        ? `<clipPath id="t"><path d="${outline}"/></clipPath><g clip-path="url(#t)">` +
          [-1, 1]
            .map((sign) => dot(Number(X(0.96)), axis + sign * span, 9, tips))
            .join("") +
          "</g>"
        : "") +
      line(outline, ink, LINE) +
      (kind === "moon" ? "" : ray(-1) + ray(1))
    );
  };

  // The fins that come in pairs, like a leaf from its stem.
  const leaf = (
    [fromX, fromY]: Point,
    length: number,
    fill: string,
    tilt: number,
  ) => {
    const [cos, sin] = [Math.cos(tilt), Math.sin(tilt)];
    const p = (along: number, across: number) =>
      `${n(fromX + length * (along * cos - across * sin))} ${n(fromY + length * (along * sin + across * cos))}`;
    return (
      shape(
        `M${p(0, -0.12)}C${p(0.3, -0.42)} ${p(0.86, -0.36)} ${p(1, -0.04)}C${p(1.04, 0.26)} ${p(0.36, 0.46)} ${p(0, 0.16)}Z`,
        fill,
      ) + (length > 18 ? line(`M${p(0.36, -0.02)}L${p(0.64, 0)}`) : "")
    );
  };

  const { eye: look, mood } = options;
  const joint =
    pectoral && ([x(pectoral.at), y(pectoral.at, pectoral.y ?? 0.62)] as Point);

  return part(
    "fish",
    [x(0.3), axis],
    [
      options.behind?.(fish) ?? "",
      part("tail", [end - 4, axis], drawTail()),
      ...options.dorsal.map((each) => fin(each, -1)),
      ...options.anal.map((each) => fin(each, 1)),
      pelvic
        ? leaf(
            [x(pelvic.at), bottom(pelvic.at) - 2],
            pelvic.length,
            pelvic.color ?? fins,
            0.9,
          )
        : "",
      `<clipPath id="b"><path d="${fish.body}"/></clipPath>`,
      flat(fish.body, side),
      `<g clip-path="url(#b)">`,
      fish.band(-0.1, backTo, back),
      fish.band(bellyFrom, 1.1, light),
      options.marks?.(fish) ?? "",
      fish.stripe(0.13, "#ffffff", 4, 0.25, 0.38, 0.4),
      "</g>",
      line(fish.body, ink, LINE),
      mouth
        ? line(
            `M${lip.map(n).join(" ")}Q${n(lip[0] + mouth.length * 0.65)} ${n(lip[1] + 1.5)} ${n(lip[0] + mouth.length)} ${n(lip[1] + (mouth.drop ?? 3))}`,
            ink,
            4.2,
          )
        : "",
      joint
        ? part(
            "fin",
            joint,
            leaf(joint, pectoral.length, pectoral.color ?? fins, 0.25),
          )
        : "",
      options.front?.(fish) ?? "",
      eye([x(look.at), y(look.at, look.y ?? 0.4)], look.size, {
        mood,
        lid: look.lid ?? back,
        iris: look.iris,
      }),
    ].join(""),
  );
}

const paths = /(<path[^>]*? d=")([^"]+)/g;

/** The whole file: in the middle of its canvas, and each line drawn by hand. */
export function svg(content: string, take: number) {
  const box = {
    left: Infinity,
    right: -Infinity,
    top: Infinity,
    bottom: -Infinity,
  };
  for (const [, tag, d] of content.matchAll(paths)) {
    if (!tag.includes(`stroke="${ink}"`)) continue;
    const half = Number(tag.match(/stroke-width="([\d.]+)/)![1]) / 2;
    for (const { points } of readPath(d))
      for (let i = 0; i < points.length; i += 2) {
        // Only where the line goes, not the handles of its curves.
        if (i % 6 !== 0) continue;
        box.left = Math.min(box.left, points[i] - half);
        box.right = Math.max(box.right, points[i] + half);
        box.top = Math.min(box.top, points[i + 1] - half);
        box.bottom = Math.max(box.bottom, points[i + 1] + half);
      }
  }
  const [wide, high] = [box.right - box.left, box.bottom - box.top];
  if (wide > 196 || high > 117)
    console.warn(`Too big: ${Math.round(wide)} x ${Math.round(high)}`);
  const [dx, dy] = [
    100 - (box.left + box.right) / 2,
    60 - (box.top + box.bottom) / 2,
  ];
  const moved = content
    .replace(paths, (_, tag: string, d: string) => {
      const lines = readPath(d).map((line) => {
        const points = line.points.map((value, i) => value + (i % 2 ? dy : dx));
        return shake(splitLine({ ...line, points }, 26), take, 0.9);
      });
      return tag + writePath(lines);
    })
    .replace(
      /data-at="(\S+) (\S+)"/g,
      (_, x: string, y: string) =>
        `data-at="${n(Number(x) + dx)} ${n(Number(y) + dy)}"`,
    );
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 120" stroke-linecap="round" stroke-linejoin="round">${moved}</svg>\n`;
}
