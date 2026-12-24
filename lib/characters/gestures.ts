// What the characters do. Times are in seconds. Each gesture goes from pose to
// pose: a long wind-up, a quick move, a hold, and the loose parts arriving late.
import { keys, settle, wave, wobble, type Rig } from "./rig";

export type Gesture = {
  seconds: number;
  loop?: boolean; // the rest play once and stay in their last pose
  still?: number; // the moment to show to those who prefer no movement
  pose: (rig: Rig, t: number) => void;
};

/** Closes the eyes for a moment, at each of these times. */
function blinks(rig: Rig, t: number, times: number[]) {
  for (const at of times)
    rig.blink(
      keys(t, [
        [at, 0],
        [at + 0.07, 1],
        [at + 0.13, 1],
        [at + 0.22, 0],
      ]),
    );
}

/** Breathes, and lets the loose parts sway. */
function breathe(rig: Rig, t: number, seconds: number, depth = 0.018) {
  rig.squash(wave(t, seconds) * depth);
  rig.whiskers(wave(t, seconds, -0.18) * 5, wave(t, seconds, -0.3) * 3);
  rig.arms(wave(t, seconds, -0.12) * 4);
  rig.turn("tail", 0, wave(t, seconds, -0.2) * 7);
  rig.turn("tail2", 0, wave(t, seconds, -0.35) * 9);
  rig.move("hat", 0, wave(t, seconds, -0.1) * -0.008);
  rig.turn("head", 0, 0, wave(t, seconds, -0.1) * 1.4);
  for (const side of ["L", "R"]) {
    const sign = side === "L" ? -1 : 1;
    rig.turn(`stalk${side}`, 0, 0, wave(t, seconds, sign * 0.1) * 4);
    rig.turn(`finger${side}`, 0, 0, Math.max(0, wave(t, seconds, 0.3)) * -12);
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
  for (const leg of ["legL", "legR"]) rig.move(leg, 0, y * 0.94);
  for (let i = 1; i <= 3; i++)
    for (const side of ["L", "R"]) rig.move(`leg${side}${i}`, 0, y * 0.97);
  rig.move("hat", 0, Math.max(0, before - y) * 0.9 + (y > 0 ? y * 0.12 : 0));
  rig.turn("hat", 0, 0, speed * -2.4);
  rig.whiskers(speed * -7, speed * -3.2);
  return y;
}

const legsUp = (rig: Rig, amount: number) => {
  rig.turn("legL", amount * 26, 0, amount * -14);
  rig.turn("legR", amount * -20, 0, amount * 14);
};

export const gestures = {
  idle: {
    seconds: 3.6,
    loop: true,
    pose(rig, t) {
      breathe(rig, t, 1.8);
      const glance = keys(t, [
        [1.5, 0],
        [1.62, 1],
        [2.7, 1],
        [2.82, 0],
      ]);
      rig.look(glance * 0.9, 0);
      rig.turn("body", 0, glance * 7);
      blinks(rig, t, [0.5, 1.45, 2.66]);
    },
  },

  // Lifts the hat with a whisker, or waves if it has none.
  hello: {
    seconds: 3,
    loop: true,
    pose(rig, t) {
      const up = keys(t, [
        [0.25, 0],
        [0.55, 1],
        [1.9, 1],
        [2.25, 0],
      ]);
      const shake = up * wave(t, 0.42);
      breathe(rig, t, 1.5, 0.012);
      rig.face(up > 0.6 ? "happy" : "open", up > 0.35 ? "mouthOpen" : "none");
      rig.turn("body", 0, up * 8, up * 5 + shake * 1.6);
      rig.squash(up * -0.03);
      // The right whisker straightens and takes the hat by the brim.
      rig.turn("whiskerR1", 0, 0, up * 40);
      rig.turn("whiskerR2", 0, 0, up * -9 + shake * 2);
      rig.turn("whiskerR3", 0, 0, up * -21 + shake * 3);
      rig.turn("whiskerR4", 0, 0, up * -23 + shake * 4);
      rig.turn("whiskerR5", 0, 0, up * -5);
      const hat = rig.get("hat");
      if (hat && up > 0.02) {
        const rest = hat.position.clone();
        rig.hold("hat", "tipR", [-0.52, -0.12, 0]);
        hat.position.lerp(rest, 1 - up);
        rig.turn("hat", 0, 0, up * -16 + shake * 6);
      }
      rig.arms(up * 14, rig.get("hat") ? up * 20 : up * 108 + shake * 20);
      rig.turn("head", 0, 0, up * 6 + shake * 2);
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
      rig.turn("tail", 0, 0, air * 26);
      rig.turn("body", 0, 0, wave(t - 0.42, 1.04) * air * 5);
      rig.face(
        t < 0.4 ? "closed" : t < 1.2 ? "happy" : "happy",
        t < 0.4 ? "none" : "mouthOpen",
      );
      if (t < 0.08) rig.face("open", "none");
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
      rig.face("happy", "mouthOpen");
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
      rig.turn("head", 0, 0, side * -5);
      rig.turn("legL", 0, 0, side * -6);
      rig.turn("legR", 0, 0, side * -6);
      for (const s of ["L", "R"])
        rig.turn(`finger${s}`, 0, 0, Math.max(0, wave(t, 0.32)) * -26);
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
      rig.turn("body", down * 9);
      rig.turn("head", down * 9);
      rig.squash(down * 0.06);
      rig.turn(
        "hat",
        keys(t, [
          [0.1, 0],
          [0.26, -5],
          [0.42, 12],
          [0.6, -5],
          [0.76, 6],
          [0.95, 0],
        ]),
      );
      rig.move(
        "hat",
        0,
        Math.max(
          0,
          keys(t, [
            [0.36, 0],
            [0.48, 0.09],
            [0.6, 0],
            [0.7, 0.04],
            [0.82, 0],
          ]),
        ),
      );
      rig.whiskers(down * -8, down * -5);
      rig.arms(Math.max(0, down) * 10);
      rig.face(t > 0.28 ? "happy" : "open", t > 0.28 ? "mouthSmile" : "none");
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
      rig.face(t < 0.3 ? "closed" : "heart", t < 0.3 ? "none" : "mouthOpen");
      for (const side of ["L", "R"])
        rig.scale(
          `heart${side}`,
          t < 0.42
            ? keys(t, [
                [0.3, 0.3],
                [0.42, 1.25],
              ])
            : 1 + 0.16 * beat,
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
      rig.whiskers(up * 12 + beat * 4, up * 6);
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
      rig.turn("head", up * -7, 0, wave(t, 1.32) * up * 4);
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
      rig.face("open", "mouthSad");
      rig.look(side, 0.15);
      rig.turn("body", 0, side * 20, side * 3);
      rig.turn("head", 0, side * 10);
      rig.whiskers(-34, -9);
      rig.arms(-8);
      rig.turn("hat", 4, 0, 8 + side * -4);
      blinks(rig, t, [1.24, 2.45]);
    },
  },

  // Fast asleep. The breath is slow, and one eye almost opens.
  sleep: {
    seconds: 4,
    loop: true,
    pose(rig, t) {
      const breath = wave(t, 4, -0.25);
      rig.face("closed", breath > 0.55 ? "mouthO" : "none");
      rig.squash(0.1 - breath * 0.045);
      rig.turn("body", 5, 0, 5 + breath * 1.2);
      rig.turn("head", 12, 0, 9 + breath * 2);
      rig.whiskers(-34 + breath * 4, 4 + breath * 2);
      rig.arms(-6 + breath * 3);
      rig.turn("hat", 14, 0, 4);
      rig.move("hat", 0, -0.03, 0.1);
      for (const side of ["L", "R"]) {
        const sign = side === "L" ? 1 : -1;
        rig.turn(`stalk${side}`, 16, 0, sign * (18 + breath * 3));
        rig.turn(`claw${side}`, 0, 0, sign * 26);
      }
      for (let i = 0; i < 3; i++) {
        const u = (t / 4 + i / 3) % 1;
        const name = `zed${i + 1}`;
        rig.show(name, true);
        rig.move(name, u * 0.34 + wave(u, 0.7) * 0.05, u * 0.72);
        rig.scale(
          name,
          Math.max(0.01, (0.35 + u * 0.8) * Math.min(1, (1 - u) * 5, u * 6)),
        );
        rig.turn(name, 0, 0, wave(u, 0.9) * 10);
      }
    },
  },

  // Bye, with the whole arm.
  wave: {
    seconds: 1.7,
    pose(rig, t) {
      const up = keys(t, [
        [0.05, 0],
        [0.3, 1],
        [1.3, 1],
        [1.55, 0],
      ]);
      const shake = up * wave(t - 0.3, 0.34);
      rig.face(up > 0.5 ? "happy" : "open", up > 0.3 ? "mouthSmile" : "none");
      rig.arms(up * 6, up * 112 + shake * 22);
      rig.whiskers(up * 4, up * 3, [0.5, 1.6 + shake]);
      rig.turn("body", 0, up * 6, up * 7 + shake * 1.5);
      rig.turn("head", 0, 0, up * 6);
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
      const alert = keys(t, [
        [2.55, 0],
        [2.7, 1],
        [3.45, 1],
        [3.8, 0],
      ]);
      breathe(rig, t, 2.2, 0.014);
      for (const name of ["rod", "line", "float"]) rig.show(name);
      rig.look(0.9, alert * -0.9);
      rig.face("open", alert > 0.5 ? "mouthO" : "none");
      rig.blink(alert * -0.55);
      rig.turn("body", 0, 8 + alert * 6, alert * -3);
      rig.squash(alert * -0.05);
      rig.move(
        "hat",
        0,
        keys(t, [
          [2.6, 0],
          [2.7, 0.14],
          [2.84, 0],
        ]),
      );
      rig.whiskers(6, 4);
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
      rig.face(t < 0.3 ? "open" : ["open", "happy"], "none");
      rig.turn("body", 0, up * 10, up * 4 + shake * 2);
      rig.turn("jaw", up * 12);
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
      for (const name of ["body", "legL", "legR"])
        rig.move(name, path[0], path[1]);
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
      rig.face(t > 2.05 ? "happy" : "open", "none");
      rig.look(t < 0.3 ? -0.8 : 0.6, 0.2);
    },
  },

  // Paddles on one side and on the other.
  row: {
    seconds: 1.8,
    loop: true,
    pose(rig, t) {
      const side = keys(t, [
        [0, 1],
        [0.16, 1],
        [0.9, -1],
        [1.06, -1],
        [1.8, 1],
      ]);
      const push = Math.abs(wave(t, 1.8, 0.1));
      rig.face("happy", "mouthSmile");
      rig.squash(push * 0.05);
      rig.move("body", side * 0.04, push * -0.02);
      rig.turn("body", push * 5, side * -14, side * -5);
      rig.turn("head", push * -4, side * 10, side * 4);
      rig.turn("tail", 0, side * 22);
      rig.turn("tail2", 0, side * 16);
      // In front of the belly, with both hands.
      const oar = rig.get("oar");
      oar?.position.set(side * 0.1, 0.55 - push * 0.08, 0.66);
      oar?.rotation.set(0.1 + push * 0.25, 0, side * 0.62);
      for (const s of ["L", "R"]) rig.reach(`arm${s}`, `hand${s}`, `grip${s}`);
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
      const rattle = keys(t, [
        [0, 0],
        [0.5, 1],
        [0.62, 1],
        [0.66, 0],
      ]);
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

/** What each character does besides, whatever the gesture. */
export function carry(rig: Rig, gesture: GestureName) {
  if (gesture === "row") return;
  // The otter's oar goes wherever the left hand does.
  rig.hold("oar", "handL", [0.02, 0, 0.06]);
}
