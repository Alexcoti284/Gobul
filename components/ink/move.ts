// A gesture. "parts" says where each part is at each moment, and "looks" which
// drawing each place shows. All of it starts, and the parts end, as drawn.
//
//   hat: "0.3, 0.7 y-38 back, 2.4 y-38, 2.8"
//
// The hat keeps still until 0.3 s; at 0.7 it is 38 up, after going a bit too
// far; it stays there until 2.4 and is in its place again at 2.8.
export type Move = {
  seconds: number;
  loops?: boolean; // until something else is asked for
  still: number; // the second that says the most, for who prefers no motion
  parts?: Record<string, string>;
  // eyes: "0.4 shut, 0.6 calm". A Shape also takes its time: "0.4 curled 0.3".
  looks?: Record<string, string>;
};

/** Where a part is: x, y (256 is the whole drawing), r (degrees), b (degrees
 *  too, but only its far end turns that much: it bends), sx, sy (scale) and o
 *  (opacity). In a track there is also s, for both scales, and q, for what
 *  stretches and gets thinner. */
export type Pose = Record<"x" | "y" | "r" | "b" | "sx" | "sy" | "o", number>;

export const asDrawn: Pose = { x: 0, y: 0, r: 0, b: 0, sx: 1, sy: 1, o: 1 };

type Ease = (t: number) => number;

const eases: Record<string, Ease> = {
  soft: (t) => t * t * (3 - 2 * t),
  linear: (t) => t,
  in: (t) => t ** 2.2, // falls
  out: (t) => 1 - (1 - t) ** 2.6, // arrives fast and settles
  back: (t) => 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2, // goes too far
  spring: (t) => 1 - Math.exp(-6 * t) * Math.cos(11 * t), // more than once
};

type Step = { at: number; ease: Ease; pose: Pose };

const known = new Map<string, Step[]>();

/** Each step of a track, with how it gets there. */
export function readTrack(track: string): Step[] {
  let steps = known.get(track);
  if (steps) return steps;
  steps = track.split(", ").map((text) => {
    const [at, ...words] = text.split(" ");
    const step = { at: Number(at), ease: eases.soft, pose: { ...asDrawn } };
    for (const word of words) {
      if (word in eases) {
        step.ease = eases[word];
        continue;
      }
      const [, name, value] = /^([a-z]+)(-?[\d.]+)$/.exec(word) ?? [];
      const number = Number(value);
      if (name === "s") step.pose.sx = step.pose.sy = number;
      else if (name === "q") {
        step.pose.sx = 1 / number;
        step.pose.sy = number;
      } else if (name in asDrawn) step.pose[name as keyof Pose] = number;
      else throw new Error(`"${word}" in "${track}"`);
    }
    return step;
  });
  known.set(track, steps);
  return steps;
}

/** Between two poses: 0 is the first and 1, the second. */
export function mixPoses(a: Pose, b: Pose, t: number): Pose {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    r: a.r + (b.r - a.r) * t,
    b: a.b + (b.b - a.b) * t,
    sx: a.sx + (b.sx - a.sx) * t,
    sy: a.sy + (b.sy - a.sy) * t,
    o: a.o + (b.o - a.o) * t,
  };
}

/** Where a part is at a moment of a gesture that lasts "seconds". */
export function poseAt(
  track: string,
  time: number,
  seconds: number,
  rest = asDrawn,
): Pose {
  const steps = readTrack(track);
  let i = steps.findIndex(({ at }) => at > time);
  if (i === -1) i = steps.length;
  const from = steps[i - 1] ?? { at: 0, pose: rest };
  const to = steps[i] ?? { at: seconds, ease: eases.soft, pose: rest };
  if (to.at <= from.at) return from.pose;
  const t = (time - from.at) / (to.at - from.at);
  return mixPoses(from.pose, to.pose, to.ease(t));
}

/** Which of the drawings of a place is the one to be seen, and how much a line
 *  has changed from the one before. */
export function lookAt(track: string | undefined, usual: string, time: number) {
  let [from, to, t] = [usual, usual, 1];
  for (const step of track?.split(", ") ?? []) {
    const [at, name, takes = 0.12] = step.split(" ");
    if (Number(at) > time) break;
    [from, to] = [to, name];
    t = Number(at) ? Math.min(1, (time - Number(at)) / Number(takes)) : 1;
  }
  return { from, to, t: eases.back(t) };
}

/** The same movement, on the other side. */
export const mirror = (track: string) =>
  track.replace(
    / ([xrb])(-?)(?=[\d.])/g,
    (_, name, sign) => ` ${name}${sign ? "" : "-"}`,
  );

/** From one pose to the next, again and again: beat(2, 0.5, "y-6", "y0"). */
export const beat = (until: number, every: number, ...poses: string[]) =>
  Array.from(
    { length: Math.round(until / every) + 1 },
    (_, i) => `${i * every} ${poses[i % poses.length]}`,
  ).join(", ");
