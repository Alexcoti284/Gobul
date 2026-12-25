import type { State } from "@/data/characters";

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
  looks?: Record<string, string>; // eyes: "0.4 shut, 0.6 calm"
};

export type Moves = Record<State, Move> & {
  whims: Move[]; // once in a while, so that waiting does not look like a loop
};

const eases: Record<string, string> = {
  soft: "ease-in-out",
  linear: "linear",
  in: "cubic-bezier(0.5, 0, 0.9, 0.5)", // falls
  out: "cubic-bezier(0.15, 0.75, 0.3, 1)", // arrives fast and settles
  back: "cubic-bezier(0.3, 1.7, 0.5, 1)", // goes a bit too far
};

/** Where a part is: x, y (256 is the whole drawing), r (degrees), s, sx, sy
 *  (scale) and o (opacity). */
export function partFrames(track: string, seconds: number): Keyframe[] {
  const steps = track.split(", ").map((step) => {
    const [at, ...words] = step.split(" ");
    const ease = words.find((word) => word in eases) ?? "soft";
    const pose = Object.fromEntries(
      words
        .filter((word) => word !== ease)
        .map((word) => {
          const [, name, value] = /^([a-z]+)(-?[\d.]+)$/.exec(word)!;
          return [name, Number(value)];
        }),
    );
    return { at: Number(at), ease, pose };
  });
  if (steps[0].at > 0) steps.unshift({ at: 0, ease: "soft", pose: {} });
  if (steps.at(-1)!.at < seconds)
    steps.push({ at: seconds, ease: "soft", pose: {} });

  return steps.map(({ at, pose }, i) => {
    const { x = 0, y = 0, r = 0, s = 1, sx = s, sy = s, o } = pose;
    return {
      offset: at / seconds,
      easing: eases[steps[i + 1]?.ease ?? "soft"],
      transform: `translate(${x}px, ${y}px) rotate(${r}deg) scale(${sx}, ${sy})`,
      ...(o !== undefined && { opacity: o }),
    };
  });
}

/** When one of the drawings of a place is the one to be seen. */
export function lookFrames(
  track: string,
  { name, usual, seconds }: { name: string; usual: string; seconds: number },
): Keyframe[] {
  const steps = track.split(", ").map((step) => step.split(" "));
  return [["0", usual], ...steps, [String(seconds), steps.at(-1)![1]]].map(
    ([at, shown]) => ({
      offset: Number(at) / seconds,
      opacity: shown === name ? 1 : 0,
      easing: "step-end",
    }),
  );
}

/** Starts a gesture on a drawing made of Part and Looks. */
export function start(
  drawing: Element,
  { seconds, parts, looks }: Move,
  times = 1,
) {
  return [
    ...drawing.querySelectorAll<SVGElement>("[data-part], [data-look]"),
  ].flatMap((element) => {
    const { part, look, name, usual } = element.dataset;
    const track = part ? parts?.[part] : looks?.[look!];
    if (!track) return [];
    return element.animate(
      part
        ? partFrames(track, seconds)
        : lookFrames(track, { name: name!, usual: usual!, seconds }),
      { duration: seconds * 1000, iterations: times, fill: "both" },
    );
  });
}
