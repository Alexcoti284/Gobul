// What the characters do. Times are in seconds. Each gesture goes from pose to
// pose: a long wind-up, a quick move, a hold, and the loose parts arriving late.
import { keys, settle, smooth, wave, wobble, type Rig } from "./rig";

export type Gesture = {
  seconds: number;
  loop?: boolean; // the rest play once and stay in their last pose
  still?: number; // the moment to show to those who prefer no movement
  pose: (rig: Rig, t: number) => void;
};

/** From 0 to 1 between a and b, and back to 0 between c and d. */
const during = (t: number, a: number, b: number, c: number, d: number) =>
  keys(t, [
    [a, 0],
    [b, 1],
    [c, 1],
    [d, 0],
  ]);

/** Closes the eyes for a moment, at each of these times. */
const blinks = (rig: Rig, t: number, times: number[]) =>
  rig.blink(
    Math.max(
      ...times.map((at) => during(t, at, at + 0.08, at + 0.12, at + 0.24)),
    ),
  );

/** Breathes, and lets the loose parts sway. */
function breathe(rig: Rig, t: number, seconds: number, depth = 0.018) {
  rig.squash(wave(t, seconds) * depth);
  rig.whiskers(wave(t, seconds, -0.18) * 5, wave(t, seconds, -0.3) * 3);
  rig.arms(wave(t, seconds, -0.12) * 4);
  rig.curl(wave(t, seconds, -0.3) * 3);
  rig.turn("tail", 0, wave(t, seconds, -0.2) * 7);
  rig.turn("tail2", 0, wave(t, seconds, -0.35) * 9);
  rig.move("hat", 0, wave(t, seconds, -0.1) * -0.008);
  for (const side of ["L", "R"]) {
    const sign = side === "L" ? -1 : 1;
    rig.turn(`stalk${side}`, 0, 0, wave(t, seconds, sign * 0.1) * 4);
    rig.turn(`finger${side}`, 0, 0, Math.max(0, wave(t, seconds, 0.3)) * -10);
  }
}

type Jump = { from: number; to: number; height: number };

const heightAt = (t: number, { from, to, height }: Jump) => {
  const u = (t - from) / (to - from);
  return u > 0 && u < 1 ? 4 * height * u * (1 - u) : 0;
};

/** Crouches, takes off and lands. The hat and the whiskers follow late. */
function leap(rig: Rig, t: number, jump: Jump, crouch = 0.24) {
  const { from, to } = jump;
  const y = heightAt(t, jump);
  const before = heightAt(t - 0.07, jump);
  const speed = (y - heightAt(t - 0.04, jump)) / 0.04;
  rig.squash(
    keys(t, [
      [from - 0.42, 0],
      [from - 0.2, crouch],
      [from - 0.05, crouch],
      [from + 0.04, -0.16],
      [(from + to) / 2, 0],
      [to - 0.03, -0.08],
      [to + 0.06, crouch * 0.9],
    ]) +
      (t > to + 0.06
        ? wobble(t - to - 0.06, 2.6, 7) * crouch * 0.9 - crouch * 0.9
        : 0),
  );
  rig.move("body", 0, y);
  rig.feet(0, y * 0.95);
  rig.move("hat", 0, Math.max(0, before - y) * 0.9 + (y > 0 ? y * 0.12 : 0));
  rig.turn("hat", 0, 0, speed * -2.4);
  rig.whiskers(speed * -7, speed * -3.2);
  rig.curl(speed * -3);
  return y;
}

const legsUp = (rig: Rig, amount: number) => {
  rig.turn("legL", amount * 26, 0, amount * -14);
  rig.turn("legR", amount * -20, 0, amount * 14);
};

/** Goes sideways on its feet: each one stays where it landed until it has to
 *  catch up with the body. */
function walk(rig: Rig, t: number, path: (t: number) => number, step = 0.26) {
  rig.move("body", path(t), Math.abs(wave(t, step)) * 0.02);
  for (let i = 1; i <= 3; i++)
    for (const side of ["L", "R"]) {
      const phase = ((i + (side === "L" ? 0 : 1)) % 2) / 2;
      const steps = Math.floor(t / step + phase);
      const landing = (n: number) => path((n + 0.72 - phase) * step);
      const [from, to] = [landing(steps - 1), landing(steps)];
      const swing = Math.min(1, (t / step + phase - steps) / 0.44);
      rig.move(
        `foot${side}${i}`,
        from + (to - from) * smooth(swing),
        Math.sin(swing * Math.PI) * Math.min(0.13, Math.abs(to - from) * 1.6),
      );
    }
}

/** Opens a claw and shuts it with a click, at each of these times. */
const snaps = (rig: Rig, side: "L" | "R", t: number, times: number[]) => {
  const open = Math.max(
    ...times.map((at) =>
      keys(t, [
        [at - 0.24, 0],
        [at - 0.07, 1],
        [at, 0],
      ]),
    ),
  );
  const click = Math.max(
    ...times.map((at) => (t < at ? 0 : wobble(t - at, 5, 16))),
  );
  rig.turn(`finger${side}`, 0, 0, open * -40 + click * 5);
  rig.turn(`claw${side}`, 0, 0, (side === "L" ? 1 : -1) * click * 4);
};

export const gestures = {
  idle: {
    seconds: 3.6,
    loop: true,
    pose(rig, t) {
      breathe(rig, t, 1.8);
      const glance = during(t, 1.5, 1.62, 2.7, 2.82);
      rig.look(glance * 0.9, 0);
      rig.turn("body", 0, glance * 7);
      // The eyes of a crab do not have to agree.
      rig.turn("stalkR", glance * 6, 0, glance * -9);
      rig.turn("stalkL", glance * -4, 0, glance * 5);
      rig.move("footR2", 0, Math.abs(during(t, 2, 2.06, 2.08, 2.16)) * 0.07);
      rig.move("footR2", 0, Math.abs(during(t, 2.2, 2.26, 2.28, 2.36)) * 0.07);
      blinks(rig, t, [0.5, 1.45, 2.66]);
    },
  },

  // A yawn that starts in the mouth and ends in the whiskers.
  yawn: {
    seconds: 4,
    loop: true,
    still: 1.7,
    pose(rig, t) {
      breathe(rig, t, 2);
      const open = keys(t, [
        [0.6, 0],
        [1.5, 1],
        [2.1, 0.94],
        [2.5, 0],
      ]);
      const chew =
        during(t, 2.62, 2.72, 2.74, 2.84) + during(t, 2.9, 3, 3.02, 3.12);
      rig.eyes("closed", during(t, 0.7, 1.2, 2.5, 2.8));
      rig.mouth(open * 0.95 + chew * 0.14, 1 - open * 0.2);
      rig.squash(open * -0.07 + during(t, 2.3, 2.6, 2.7, 3.1) * 0.05);
      rig.turn("body", open * -7);
      rig.turn("hat", open * -5);
      rig.arms(open * 26 + wave(t, 0.16) * during(t, 1.3, 1.5, 1.9, 2.1) * 2);
      rig.whiskers(open * 5, open * 4);
      blinks(rig, t, [0.3, 3.4]);
    },
  },

  // Sets the hat straight with a whisker.
  tidy: {
    seconds: 3.2,
    loop: true,
    still: 1.2,
    pose(rig, t) {
      breathe(rig, t, 1.6);
      const up = during(t, 0.4, 0.85, 1.9, 2.3);
      const tug =
        during(t, 0.95, 1.08, 1.2, 1.36) - during(t, 1.36, 1.5, 1.62, 1.8);
      rig.whiskers(up * 28 + tug * 2, up * 5 + tug, [0, 1]);
      rig.turn("whiskerR1", up * -30);
      rig.turn("hat", 0, 0, tug * 7);
      rig.look(up * 0.6, up * 0.9);
      rig.turn("body", 0, up * 5, up * 3);
      rig.mouth(during(t, 2, 2.15, 2.6, 2.8) * 0.24);
      blinks(rig, t, [0.2, 1.9, 2.9]);
    },
  },

  // Opens and shuts the claws, one and the other, like castanets.
  snap: {
    seconds: 3,
    loop: true,
    still: 0.95,
    pose(rig, t) {
      breathe(rig, t, 1.5, 0.012);
      const left = during(t, 0.2, 0.45, 1.35, 1.6);
      const right = during(t, 1.3, 1.55, 2.4, 2.7);
      rig.arms(left * 100, right * 100);
      snaps(rig, "L", t, [0.75, 1.1]);
      snaps(rig, "R", t, [1.85, 2.05, 2.25]);
      rig.look(right - left, (left + right) * 0.4);
      rig.turn("stalkL", 0, 0, left * 12 - right * 6);
      rig.turn("stalkR", 0, 0, left * 6 - right * 12);
      rig.turn("body", 0, (right - left) * 9, (left - right) * 4);
      rig.mouth((left + right) * 0.3);
      blinks(rig, t, [0.1, 1.42, 2.6]);
    },
  },

  // Runs sideways to one side, thinks better of it, and comes back.
  scuttle: {
    seconds: 4.2,
    loop: true,
    still: 1,
    pose(rig, t) {
      const path = (at: number) =>
        keys(at, [
          [0.3, 0],
          [0.95, 0.34],
          [1.75, 0.34],
          [2.75, -0.32],
          [3.2, -0.32],
          [3.75, 0],
        ]);
      const speed = (path(t + 0.03) - path(t - 0.03)) / 0.06;
      breathe(rig, t, 1.4, 0.012);
      walk(rig, t, path);
      rig.turn("body", 0, 0, speed * -9);
      rig.arms(Math.abs(speed) * 34);
      rig.turn("stalkL", 0, 0, speed * 16);
      rig.turn("stalkR", 0, 0, speed * 16);
      rig.look(
        keys(t, [
          [0.1, 0],
          [0.25, 1],
          [1.1, 1],
          [1.3, -1],
          [2.8, -1],
          [3, 0.9],
          [3.8, 0.9],
          [4, 0],
        ]),
      );
      blinks(rig, t, [1.2, 2.9]);
    },
  },

  // Looks at its key, and then around, in case someone else did too.
  key: {
    seconds: 4,
    loop: true,
    still: 1.2,
    pose(rig, t) {
      breathe(rig, t, 2, 0.012);
      const up = during(t, 0.3, 0.75, 1.9, 2.3);
      const wary = during(t, 2.1, 2.3, 3.4, 3.7);
      const side = keys(t, [
        [2.1, 0],
        [2.3, -1],
        [2.75, -1],
        [2.9, 1],
        [3.4, 1],
        [3.6, 0],
      ]);
      rig.arms(up * 40, wary * 22);
      rig.turn("clawL", 0, 0, up * -24);
      rig.turn("key", 0, 0, wave(t, 0.62) * (4 + up * 12));
      rig.look(side * wary - up * 0.9, up * -0.1);
      for (const s of ["L", "R"])
        rig.turn(`stalk${s}`, up * 8, 0, up * 14 - side * 10);
      rig.blink(wary * 0.34);
      rig.turn("body", 0, side * 11 - up * 6, up * 3);
      rig.squash(wary * 0.06);
      rig.mouth(up * 0.3 - wary);
      blinks(rig, t, [0.15, 1.95]);
    },
  },

  // Lifts its beak and lets the whole port know.
  call: {
    seconds: 3.4,
    loop: true,
    still: 1.06,
    pose(rig, t) {
      breathe(rig, t, 1.7);
      const up = during(t, 0.5, 0.8, 2.1, 2.5);
      const cry = Math.max(
        during(t, 0.8, 0.88, 1.08, 1.2),
        during(t, 1.22, 1.3, 1.5, 1.6),
        during(t, 1.62, 1.68, 1.76, 1.84),
      );
      rig.turn("body", up * -13 + cry * -3);
      rig.squash(cry * -0.05);
      rig.mouth(cry * 0.95);
      rig.eyes("closed", during(t, 0.76, 0.86, 1.8, 1.95));
      rig.arms(up * 10 + cry * 9);
      rig.turn("tail", up * 10);
      blinks(rig, t, [0.25, 2.8]);
    },
  },

  // Stretches one wing, as far as it goes.
  stretch: {
    seconds: 3.8,
    loop: true,
    still: 1.5,
    pose(rig, t) {
      breathe(rig, t, 1.9);
      const out = during(t, 0.4, 1.1, 1.9, 2.5);
      rig.arms(0, out * 78 + wave(t, 0.14) * during(t, 1.2, 1.4, 1.7, 1.9) * 2);
      rig.turn("body", 0, out * -6, out * 6);
      rig.turn("legR", 0, 0, out * 8);
      rig.look(out * 0.9, out * 0.2);
      rig.eyes("happy", during(t, 1, 1.15, 1.95, 2.1));
      blinks(rig, t, [0.25, 2.6, 3.2]);
    },
  },

  // Flattens itself against the ground, has a look, and pops up again.
  hide: {
    seconds: 4,
    loop: true,
    still: 1.4,
    pose(rig, t) {
      const down = keys(t, [
        [0.4, 0],
        [0.75, 1],
        [2.4, 1],
        [2.56, -0.36],
        [2.76, 0.14],
        [2.94, 0],
      ]);
      const side = keys(t, [
        [0.95, 0],
        [1.1, -1],
        [1.55, -1],
        [1.72, 1],
        [2.2, 1],
        [2.36, 0],
      ]);
      breathe(rig, t, 2, 0.012);
      rig.squash(down * 0.26);
      rig.look(side, down > 0 ? 0.35 * down : 0);
      rig.turn("body", 0, side * 9);
      rig.arms(down * -16);
      rig.curl(down * 12);
      rig.blink(Math.max(0, down) * 0.2);
      rig.eyes("happy", during(t, 2.62, 2.74, 3.3, 3.45));
      rig.mouth(during(t, 2.5, 2.62, 3.2, 3.5) * 0.55);
      blinks(rig, t, [0.2, 1.6, 3.65]);
    },
  },

  // Rolls up its arms and lets them go, one after the other.
  curl: {
    seconds: 3.6,
    loop: true,
    still: 1,
    pose(rig, t) {
      breathe(rig, t, 1.8);
      const left = during(t, 0.3, 0.8, 1.1, 1.7);
      const right = during(t, 1.2, 1.7, 2, 2.6);
      rig.arms(left * -20, right * -20);
      rig.curl(left * 24, right * 24);
      rig.look(right - left, (left + right) * 0.5);
      rig.turn("body", 0, (right - left) * 6, (left - right) * 5);
      for (const [i, foot] of ["L1", "R2", "L3", "R1", "L2", "R3"].entries())
        rig.move(
          `foot${foot}`,
          0,
          during(
            t,
            0.4 + i * 0.4,
            0.5 + i * 0.4,
            0.56 + i * 0.4,
            0.7 + i * 0.4,
          ) * 0.08,
        );
      rig.mouth((left + right) * 0.22);
      blinks(rig, t, [0.15, 1.2, 2.7]);
    },
  },

  // Lifts the hat with a whisker, or waves if it has none.
  hello: {
    seconds: 3,
    loop: true,
    pose(rig, t) {
      const up = during(t, 0.25, 0.55, 1.9, 2.25);
      const shake = up * wave(t, 0.42);
      breathe(rig, t, 1.5, 0.012);
      rig.eyes("happy", during(t, 0.36, 0.48, 2, 2.14));
      rig.mouth(up * (0.72 + 0.1 * wave(t, 0.42)));
      rig.turn("body", 0, up * 8, up * 5 + shake * 1.6);
      rig.squash(up * -0.03);
      liftWhisker(rig, up, shake);
      const hat = rig.get("hat");
      if (hat && up > 0.02) {
        const rest = hat.position.clone();
        rig.hold("hat", "tipR", [-0.52, -0.12, 0]);
        hat.position.lerp(rest, 1 - up);
        rig.turn("hat", 0, 0, up * -16 + shake * 6);
      }
      rig.arms(up * 14, hat ? up * 20 : up * 108 + shake * 20);
      rig.curl(0, up * -9 + shake * 8);
      blinks(rig, t, [2.6]);
    },
  },

  // One leap for joy.
  jump: {
    seconds: 1.5,
    pose(rig, t) {
      const jump = { from: 0.42, to: 0.94, height: 0.62 };
      const y = leap(rig, t, jump);
      const air = Math.min(1, y / 0.3);
      rig.arms(
        keys(t, [
          [0.05, 0],
          [0.25, -22],
          [0.38, -22],
          [0.48, 118],
          [0.86, 104],
          [1.02, -14],
          [1.25, 0],
        ]),
      );
      legsUp(rig, air);
      rig.turn("tail", 0, 0, air * 12);
      rig.turn("body", 0, 0, wave(t - 0.42, 1.04) * air * 5);
      if (t < 0.42) rig.eyes("closed", during(t, 0.04, 0.14, 0.34, 0.42));
      else
        rig.eyes(
          "happy",
          keys(t, [
            [0.42, 0],
            [0.5, 1],
          ]),
        );
      rig.mouth(
        keys(t, [
          [0.36, 0],
          [0.5, 1],
          [0.92, 0.9],
          [1.02, 0.5],
          [1.2, 0.62],
        ]),
      );
    },
  },

  // Dances from one side to the other, holding each pose.
  cheer: {
    seconds: 1.28,
    loop: true,
    pose(rig, t) {
      const side = keys(t, [
        [0, -1],
        [0.4, -1],
        [0.54, 1],
        [1.04, 1],
        [1.18, -1],
      ]);
      const passing = 1 - Math.abs(side);
      const beat = Math.abs(wave(t, 1.28));
      rig.eyes("happy");
      rig.mouth(0.6 + beat * 0.25);
      rig.squash(passing * 0.12 - beat * 0.035);
      rig.move("body", side * 0.11, beat * 0.05);
      rig.turn("body", 0, side * 13, side * -8);
      rig.arms(78 - side * 34 + beat * 8, 78 + side * 34 + beat * 8);
      rig.whiskers(side * -4 + beat * 8, beat * 5, [
        1 - side * 0.7,
        1 + side * 0.7,
      ]);
      rig.turn(
        "hat",
        0,
        0,
        keys(t, [
          [0, 9],
          [0.46, 9],
          [0.62, -9],
          [1.1, -9],
          [1.28, 9],
        ]),
      );
      rig.move("hat", 0, passing * 0.07);
      rig.turn("tail", 0, side * 16);
      rig.turn("legL", 0, 0, side * -6);
      rig.turn("legR", 0, 0, side * -6);
      for (const [s, sign] of [
        ["L", -1],
        ["R", 1],
      ] as const) {
        rig.turn(`finger${s}`, 0, 0, Math.max(0, wave(t, 0.32)) * -30);
        rig.turn(`stalk${s}`, 0, 0, side * -7);
        // It lifts the feet of the side that it leaves.
        for (let i = 1; i <= 3; i++)
          rig.move(
            `foot${s}${i}`,
            0,
            Math.max(0, -side * sign) * 0.05 * (i === 2 ? 0.4 : 1),
          );
      }
    },
  },

  // Says yes, once and a bit more.
  nod: {
    seconds: 1.1,
    pose(rig, t) {
      const down = keys(t, [
        [0.05, 0],
        [0.2, -0.35],
        [0.36, 1],
        [0.52, 0],
        [0.68, 0.55],
        [0.86, 0],
      ]);
      rig.turn("body", down * 12);
      rig.squash(down * 0.06);
      rig.turn(
        "hat",
        keys(t, [
          [0.1, 0],
          [0.26, -5],
          [0.42, 9],
          [0.6, -5],
          [0.76, 5],
          [0.95, 0],
        ]),
      );
      rig.move(
        "hat",
        0,
        keys(t, [
          [0.36, 0],
          [0.48, 0.09],
          [0.6, 0],
          [0.7, 0.04],
          [0.82, 0],
        ]),
      );
      rig.whiskers(down * -8, down * -5);
      rig.arms(Math.max(0, down) * 10);
      rig.eyes(
        "happy",
        keys(t, [
          [0.2, 0],
          [0.32, 1],
        ]),
      );
      rig.mouth(
        keys(t, [
          [0.24, 0],
          [0.44, 0.42],
        ]),
      );
    },
  },

  // The eyes turn into hearts.
  love: {
    seconds: 2,
    pose(rig, t) {
      const beat = t < 0.3 ? 0 : 0.5 + 0.5 * wave(t - 0.3, 0.44, -0.25);
      const start = keys(t, [
        [0.12, 0],
        [0.3, 0.16],
        [0.42, -0.08],
        [0.56, 0],
      ]);
      rig.squash(start - beat * 0.03);
      if (t < 0.3)
        rig.eyes(
          "closed",
          keys(t, [
            [0.08, 0],
            [0.2, 1],
          ]),
        );
      else rig.eyes("heart");
      rig.mouth(
        keys(t, [
          [0.28, 0],
          [0.44, 0.75],
        ]) +
          beat * 0.08,
      );
      for (const side of ["L", "R"])
        rig.scale(
          `heart${side}`,
          t < 0.42
            ? keys(t, [
                [0.3, 0.3],
                [0.42, 1.2],
              ])
            : 1 + 0.12 * beat,
        );
      const up = keys(
        t,
        [
          [0.28, 0],
          [0.45, 1],
        ],
        settle,
      );
      rig.arms(up * (62 + beat * 10));
      rig.whiskers(up * -6 + beat * 4, up * 3);
      rig.turn("body", up * -6, 0, wave(t, 1.32) * up * 4);
      rig.move(
        "hat",
        0,
        keys(t, [
          [0.28, 0],
          [0.38, 0.2],
          [0.52, 0],
        ]),
      );
      for (let i = 0; i < 3; i++) {
        const u = (t - 0.4 - i * 0.24) / 1.1;
        const name = `floatHeart${i + 1}`;
        rig.show(name, u > 0 && u < 1);
        rig.move(
          name,
          wave(u, 0.8, i / 3) * 0.08,
          settle(Math.min(1, Math.max(0, u))) * 0.75,
        );
        rig.scale(
          name,
          Math.max(
            0.01,
            Math.sin(Math.min(1, Math.max(0, u)) * Math.PI) ** 0.6,
          ),
        );
      }
    },
  },

  // Something is missing: looks to one side, then to the other.
  lost: {
    seconds: 3.2,
    loop: true,
    pose(rig, t) {
      const side = keys(t, [
        [0.1, 0],
        [0.32, -1],
        [1.2, -1],
        [1.45, 1],
        [2.4, 1],
        [2.65, 0],
      ]);
      breathe(rig, t, 1.6, 0.014);
      rig.blink(0.3);
      rig.mouth(-1);
      rig.look(side, 0.15);
      rig.turn("body", 0, side * 20, side * 3);
      rig.whiskers(-34, -9);
      rig.arms(-8);
      rig.curl(-9);
      rig.turn("hat", 4, 0, 8 + side * -4);
      for (const s of ["L", "R"]) rig.turn(`stalk${s}`, 0, 0, side * -9);
      blinks(rig, t, [1.24, 2.45]);
    },
  },

  // Fast asleep. The breath is slow, and the mouth opens a little with it.
  sleep: {
    seconds: 4,
    loop: true,
    pose(rig, t) {
      const breath = wave(t, 4, -0.25);
      rig.eyes("closed");
      rig.mouth(Math.max(0, breath) * 0.42, 0.62);
      rig.squash(0.1 - breath * 0.045);
      rig.turn("body", 5, 0, 5 + breath * 1.2);
      rig.whiskers(-34 + breath * 4, 4 + breath * 2);
      rig.arms(-6 + breath * 3);
      rig.turn("hat", 6, 0, 5);
      rig.move("hat", 0, 0, 0.03);
      for (const side of ["L", "R"]) {
        const sign = side === "L" ? 1 : -1;
        rig.turn(`stalk${side}`, 5, 0, sign * (18 + breath * 3));
        rig.turn(`claw${side}`, 0, 0, sign * 26);
      }
      for (let i = 0; i < 3; i++) {
        const u = (t / 4 + i / 3) % 1;
        const name = `zed${i + 1}`;
        rig.show(name, true);
        rig.move(name, u * 0.6 + wave(u, 0.7) * 0.05, u * 1.08);
        rig.scale(
          name,
          Math.max(0.01, (0.4 + u * 0.62) * Math.min(1, (1 - u) * 5, u * 6)),
        );
        rig.turn(name, 0, 0, wave(u, 0.9) * 10);
      }
    },
  },

  // Bye, with a whisker.
  wave: {
    seconds: 1.7,
    pose(rig, t) {
      const up = during(t, 0.05, 0.3, 1.3, 1.55);
      const shake = up * wave(t - 0.3, 0.34);
      rig.eyes("happy", during(t, 0.12, 0.24, 1.36, 1.5));
      rig.mouth(up * 0.5);
      rig.arms(up * 20, up * 60);
      rig.whiskers(up * -6 + shake * 17, up * -5 + shake * 7, [0, 1]);
      rig.turn("body", 0, up * 6, up * 7 - shake * 1.5);
      rig.turn("hat", 0, 0, up * -5 - shake * 2);
      rig.turn("tail", 0, shake * 10);
    },
  },

  // Waits for a bite, with the rod up. Once in a while the float goes under.
  fish: {
    seconds: 4.4,
    loop: true,
    pose(rig, t) {
      const bite = keys(t, [
        [2.5, 0],
        [2.62, 1],
        [2.76, 0.2],
        [2.9, 1],
        [3.3, 1],
        [3.5, 0],
      ]);
      const alert = during(t, 2.55, 2.7, 3.45, 3.8);
      breathe(rig, t, 2.2, 0.014);
      for (const name of ["rod", "line", "float"]) rig.show(name);
      rig.look(0.9, alert * -0.9);
      rig.mouth(alert * 0.42, 1 - alert * 0.4);
      rig.blink(alert * -0.4);
      rig.turn("body", 0, 8 + alert * 6, alert * -3);
      rig.squash(alert * -0.05);
      rig.move("hat", 0, during(t, 2.6, 2.7, 2.7, 2.84) * 0.14);
      rig.whiskers(9, 5, [0, 1]);
      rig.turn("rod", 0, 0, wave(t, 2.2) * 1.4 - bite * 5);
      rig.reach("armR", "handR", "rodGrip");
      rig.move("float", wave(t, 4.4) * 0.03, wave(t, 1.1) * 0.022 - bite * 0.2);
      rig.turn("float", 0, 0, wave(t, 1.47) * 6);
      rig.between("line", "rodTip", "float");
      blinks(rig, t, [0.7, 1.9, 4]);
    },
  },

  // Brings a message, and is proud of it.
  mail: {
    seconds: 1.9,
    pose(rig, t) {
      const jump = { from: 0.34, to: 0.72, height: 0.3 };
      const y = leap(rig, t, jump, 0.18);
      const up = keys(
        t,
        [
          [0.34, 0],
          [0.55, 1],
        ],
        settle,
      );
      const shake =
        up * wave(t - 0.55, 0.5) * Math.max(0, 1 - (t - 0.55) / 1.1);
      rig.show("letter", up > 0.1);
      rig.arms(up * 18 + (y / 0.3) * 60, up * 128 + shake * 9);
      rig.eyes(
        ["open", "happy"],
        keys(t, [
          [0.4, 0],
          [0.52, 1],
        ]),
      );
      rig.turn("body", 0, up * 10, up * 4 + shake * 2);
      rig.mouth(up * 0.46);
      legsUp(rig, y / 0.3);
      if (t < 0.34) blinks(rig, t, [0.08]);
    },
  },

  // Flies away with what was deleted, and comes back as if nothing happened.
  steal: {
    seconds: 2.6,
    pose(rig, t) {
      const away = keys(
        t,
        [
          [0.3, 0],
          [1, 1],
        ],
        (u) => u * u,
      );
      const back = keys(
        t,
        [
          [1.45, 1],
          [2, 0],
        ],
        settle,
      );
      const gone = t < 1.2 ? away : back;
      const flying = gone > 0.001 && gone < 1;
      rig.show("prize", t < 1.2);
      rig.squash(
        keys(t, [
          [0, 0],
          [0.16, 0.2],
          [0.28, 0.2],
          [0.36, -0.12],
          [0.6, 0],
          [1.98, 0],
          [2.06, 0.2],
          [2.24, -0.04],
          [2.4, 0],
        ]),
      );
      const path =
        t < 1.2 ? [gone * 2.6, gone * 2.2] : [gone * -2.6, gone * 1.8];
      rig.move("body", path[0], path[1]);
      rig.feet(path[0], path[1]);
      rig.turn("body", flying ? -6 : 0, 0, t < 1.2 ? gone * -26 : gone * -18);
      const flap = flying ? wave(t, 0.2) : 0;
      rig.arms(
        flying
          ? 88 + flap * 44
          : keys(t, [
              [0.05, 0],
              [0.2, 30],
              [0.3, 30],
            ]) * (t < 1 ? 1 : 0),
      );
      legsUp(rig, flying ? 1 : 0);
      rig.eyes(
        "happy",
        keys(t, [
          [2.05, 0],
          [2.18, 1],
        ]),
      );
      rig.look(t < 0.3 ? -0.8 : 0.6, 0.2);
    },
  },

  // An oar in each arm, and off it goes.
  row: {
    seconds: 1.7,
    loop: true,
    pose(rig, t) {
      const reach = wave(t, 1.7); // the arms go forward, and pull back
      const lift = wave(t, 1.7, 0.25); // with the oars out of the water
      rig.eyes("happy");
      rig.mouth(0.42 - reach * 0.12);
      rig.squash(reach * 0.04);
      rig.turn("body", reach * 8);
      rig.arms(lift * 36);
      rig.curl(-10);
      for (const [side, sign] of [
        ["L", -1],
        ["R", 1],
      ] as const) {
        rig.turn(`arm${side}`, 0, sign * reach * -26);
        rig.show(`oar${side}`);
        rig.hold(`oar${side}`, `hand${side}`, [0, 0, 0.09]);
        rig.turn(`oar${side}`, reach * 22, 0, sign * (13 + lift * 9));
      }
    },
  },

  // The chest wants to be opened.
  ready: {
    seconds: 2,
    loop: true,
    pose(rig, t) {
      const y =
        heightAt(t, { from: 0.3, to: 0.56, height: 0.2 }) +
        heightAt(t, { from: 0.62, to: 0.78, height: 0.07 });
      rig.show("pearls", false);
      rig.show("glow", y > 0.02);
      rig.move("body", 0, y);
      rig.squash(
        keys(t, [
          [0.08, 0],
          [0.22, 0.12],
          [0.3, 0.1],
          [0.36, -0.08],
          [0.56, 0],
          [0.62, 0.1],
          [0.72, 0],
          [0.86, 0.04],
          [1, 0],
        ]),
      );
      rig.turn(
        "body",
        0,
        0,
        keys(t, [
          [0.28, 0],
          [0.4, -6],
          [0.56, 3],
          [0.7, -2],
          [0.84, 0],
        ]),
      );
      rig.turn(
        "lid",
        keys(t, [
          [0.3, 0],
          [0.42, -13],
          [0.56, 0],
          [0.66, -4],
          [0.76, 0],
        ]),
      );
    },
  },

  // Rattles harder and harder, and the lid flies open.
  open: {
    seconds: 1.6,
    pose(rig, t) {
      const rattle = during(t, 0, 0.5, 0.62, 0.66);
      const lid = keys(t, [
        [0.66, 0],
        [0.8, 1.14],
        [0.98, 0.95],
        [1.12, 1.02],
        [1.26, 1],
      ]);
      rig.show("pearls", lid > 0.05);
      rig.show("glow", rattle > 0.4 || lid > 0);
      rig.squash(
        keys(t, [
          [0.4, 0],
          [0.6, 0.2],
          [0.66, 0.2],
          [0.76, -0.18],
          [0.94, 0.08],
          [1.1, -0.02],
          [1.24, 0],
        ]),
      );
      rig.turn(
        "body",
        0,
        wave(t, 0.11) * rattle * 3,
        wave(t, 0.085) * rattle * 3.4,
      );
      rig.move(
        "body",
        wave(t, 0.09) * rattle * 0.02,
        heightAt(t, { from: 0.66, to: 0.92, height: 0.12 }),
      );
      rig.turn("lid", lid * -106 - Math.abs(wave(t, 0.17)) * rattle * 5);
    },
  },
} satisfies Record<string, Gesture>;

export type GestureName = keyof typeof gestures;

/** The right whisker straightens and takes the hat by the brim. */
function liftWhisker(rig: Rig, up: number, shake: number) {
  rig.turn("whiskerR1", 0, 0, up * 40);
  rig.turn("whiskerR2", 0, 0, up * -9 + shake * 2);
  rig.turn("whiskerR3", 0, 0, up * -21 + shake * 3);
  rig.turn("whiskerR4", 0, 0, up * -23 + shake * 4);
  rig.turn("whiskerR5", 0, 0, up * -5);
}

/** Puts a character as it is at some moment of a gesture. */
export function perform(rig: Rig, gesture: GestureName, t: number) {
  rig.rest();
  gestures[gesture].pose(rig, t);
  rig.finish();
}
