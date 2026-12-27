import type { ReactNode } from "react";

import type { Hat, SkinOf } from "@/data/rewards";

import { mirror } from "../ink/move";
import { Limb, Looks, Oval, Part, Shape } from "../ink/parts";
import { HatOn } from "./hats";
import type { Moves } from "./moves";

const skins: Record<
  SkinOf<"cranc">,
  { shell: string; edge: string; light: string; blush: string }
> = {
  cranc: {
    shell: "#e67a5e",
    edge: "#b4523a",
    light: "#f0a18b",
    blush: "#f9c4b6",
  },
  bluecrab: {
    shell: "#5f97cf",
    edge: "#3a689b",
    light: "#9cc3e6",
    blush: "#f3b7ae",
  },
  greencrab: {
    shell: "#93a95f",
    edge: "#62763a",
    light: "#c2d294",
    blush: "#f2c497",
  },
};
type Colours = (typeof skins)["cranc"];

const claw = (name: string, { shell, light }: Colours) => (
  <>
    <Shape
      of={name}
      fill={shell}
      keys={{
        open: "M-24 22C-40 0 -34 -36 -2 -46C-8 -32 -6 -20 2 -12C8 -26 18 -34 32 -34C40 -10 30 18 8 28C-4 32 -18 30 -24 22Z",
        shut: "M-24 22C-42 2 -36 -40 6 -48C2 -38 2 -30 6 -20C8 -30 12 -36 18 -42C38 -16 32 18 8 28C-4 32 -18 30 -24 22Z",
      }}
    />
    <path d="M-20 -14C-19 -22 -16 -27 -13 -30" stroke={light} strokeWidth="7" />
  </>
);

// As long as he is wide: the teeth are at 0 and the ring, at the far end.
const keyShape =
  "M0 0H270M6 0V28M34 0V20M254 -12V12M270 0A22 22 0 0 1 314 0A22 22 0 0 1 270 0";
const key = (
  <>
    <path d={keyShape} strokeWidth="28" />
    <path d={keyShape} strokeWidth="13" className="stroke-sun" />
  </>
);

const legs = [
  "M52 186Q24 196 18 222",
  "M66 198Q44 212 42 234",
  "M84 208Q72 222 72 240",
  "M204 186Q232 196 238 222",
  "M190 198Q212 212 214 234",
];

function Eye({
  name,
  x,
  shell,
  children,
}: {
  name: string;
  x: 96 | 160;
  shell: string;
  children?: ReactNode; // what is on it
}) {
  const isLeft = x === 96;
  const circle = (r: number, inside?: ReactNode) => (
    <>
      <Oval fill={inside ? "#ffffff" : shell} at={[x, 60]} r={r} />
      {inside}
    </>
  );
  return (
    <Part name={name} at={[x, 110]} loose={1}>
      <Limb
        d={isLeft ? "M100 112L96 70" : "M156 112L160 70"}
        colour={shell}
        width={10}
      />
      <Looks
        of="eyes"
        half={circle(
          20,
          <>
            <Part name="pupil" at={[x - 4, 66]} gaze={6}>
              <path d={`M${x - 8} 66h.01`} strokeWidth="15" />
            </Part>
            <path fill={shell} d={`M${x - 20} 60A20 20 0 0 1 ${x + 20} 60Z`} />
          </>,
        )}
        shut={
          <>
            {circle(20)}
            <path d={`M${x - 11} 61Q${x} 71 ${x + 11} 61`} />
          </>
        }
        glad={
          <>
            {circle(20)}
            <path d={`M${x - 11} 65Q${x} 50 ${x + 11} 65`} />
          </>
        }
        wide={circle(
          22,
          <>
            <path d={`M${isLeft ? x + 4 : x - 4} 62h.01`} strokeWidth="12" />
            <path
              className="dark:stroke-ink"
              d={isLeft ? "M74 30L112 42" : "M182 30L144 42"}
              strokeWidth="10"
            />
          </>,
        )}
      />
      {children}
    </Part>
  );
}

/** The crab who keeps the key of the chests: proud, and he would never admit
 *  that he likes helping. */
export function Cranc({
  hat,
  skin = "cranc",
}: {
  hat?: Hat;
  skin?: SkinOf<"cranc">;
}) {
  const colours = skins[skin];
  const { shell, edge, light, blush } = colours;
  return (
    <>
      <Part name="legs" at={[128, 240]}>
        {legs.map((d) => (
          <Limb key={d} d={d} colour={edge} width={6} />
        ))}
        <Part name="leg" at={[172, 208]}>
          <Limb d="M172 208Q184 222 184 240" colour={edge} width={6} />
        </Part>
      </Part>

      <Part name="all" at={[128, 214]}>
        <Looks
          of="key"
          tucked={
            <Part name="key" at={[128, 110]} loose={0.7}>
              <g transform="translate(-2 216) rotate(-39)">{key}</g>
            </Part>
          }
          none={null}
        />
        <Eye name="eye-right" x={160} shell={shell} />
        {/* A hat only fits one of his eyes. */}
        <Eye name="eye-left" x={96} shell={shell}>
          <HatOn hat={hat} at={[96, 46]} size={0.52} tilt={-8} />
        </Eye>
        <path
          fill={shell}
          d="M36 150C36 108 76 94 128 94C180 94 220 108 220 150C220 192 182 214 128 214C74 214 36 192 36 150Z"
        />
        <g stroke="none" fill={light}>
          <path d="M56 134C62 117 82 107 108 104C88 111 76 118 68 132C64 140 53 142 56 134Z" />
        </g>
        {/* The key hangs from a strap, like a sword. */}
        <Limb d="M206 116C196 156 146 194 84 206" colour="#21797f" width={10} />
        <Part name="blush" at={[128, 134]} isHidden>
          <g stroke="none" fill={blush}>
            <Oval at={[84, 138]} r={15} ry={9} />
            <Oval at={[168, 138]} r={15} ry={9} />
          </g>
        </Part>
        <Looks
          of="mouth"
          sulk={<path d="M110 142Q119 133 128 140Q137 133 146 142" />}
          smile={<path d="M114 135Q129 150 146 133" />}
          cheer={
            <path
              className="fill-deep"
              d="M106 140H150C148 164 108 164 106 140Z"
            />
          }
          whistle={<Oval className="fill-deep" at={[120, 142]} r={5} />}
          shout={
            <path
              className="fill-deep"
              d="M108 164C110 142 146 142 148 164C140 158 116 158 108 164Z"
            />
          }
        />

        <Looks
          of="right"
          rest={
            <Part name="arm-right" at={[212, 156]} loose={0.4}>
              <Limb
                d="M212 156C240 168 238 202 204 208"
                colour={shell}
                width={14}
              />
              <g transform="translate(188 196) scale(-1 1) rotate(-30)">
                {claw("snap-right", colours)}
              </g>
            </Part>
          }
          hold={
            <>
              <Limb
                d="M212 156C238 172 232 200 200 188"
                colour={shell}
                width={14}
              />
              <g transform="translate(184 162) scale(-1 1) rotate(-14) scale(.92)">
                {claw("snap-right", colours)}
              </g>
            </>
          }
          up={
            <Part name="up-right" at={[208, 158]} loose={0.6}>
              <Limb
                d="M206 160C228 152 236 134 230 112"
                colour={shell}
                width={14}
              />
              <g transform="translate(228 88) scale(-1 1) rotate(-14) scale(1.12)">
                {claw("snap-right", colours)}
              </g>
            </Part>
          }
          point={
            <Part name="point" at={[210, 158]}>
              <Limb
                d="M208 158C232 156 244 170 240 190"
                colour={shell}
                width={14}
              />
              <g transform="translate(236 212) rotate(186)">
                {claw("snap-right", colours)}
              </g>
            </Part>
          }
          knock={
            <Part name="tap" at={[210, 158]}>
              <g transform="translate(216 238) rotate(-85) scale(.8)">{key}</g>
              <Limb
                d="M208 158C228 152 240 146 240 138"
                colour={shell}
                width={14}
              />
              <g transform="translate(228 156) rotate(196)">
                {claw("snap-right", colours)}
              </g>
            </Part>
          }
        />
        <Looks
          of="left"
          rest={
            <Part name="arm-left" at={[44, 156]} loose={0.4}>
              <Limb
                d="M44 156C16 168 18 202 52 208"
                colour={shell}
                width={14}
              />
              <Part name="claw" at={[58, 210]}>
                <g transform="translate(68 196) rotate(-30)">
                  {claw("snap-left", colours)}
                </g>
              </Part>
            </Part>
          }
          up={
            <Part name="up-left" at={[48, 158]} loose={0.6}>
              <Limb
                d="M50 160C28 152 20 134 26 112"
                colour={shell}
                width={14}
              />
              <g transform="translate(28 88) rotate(-14) scale(1.12)">
                {claw("snap-left", colours)}
              </g>
            </Part>
          }
        />
      </Part>
    </>
  );
}

// His foot says how he feels.
const taps = (from: number, count: number) =>
  Array.from({ length: count }, (_, i) => {
    const at = from + i * 0.25;
    return `${at}, ${at + 0.1} r-22 out, ${at + 0.22} in`;
  }).join(", ");

const snaps = (from: number, count: number) =>
  Array.from({ length: count }, (_, i) => {
    const at = from + i * 0.24;
    return `${at} shut 0.08, ${at + 0.11} open 0.1`;
  }).join(", ");

const alarm =
  "0.12 b10, 0.3 b-12 out, 0.46 b10, 0.62 b-12, 0.78 b10, 0.94 b-12, 1.1 b10, 1.26 b-8, 1.5 b2, 2.05";

// He gives as little as he can, until something slips out.
export const cranc: Moves = {
  idle: {
    seconds: 4.4,
    still: 0,
    parts: {
      leg: `${taps(0.2, 3)}, ${taps(2.4, 3)}`,
      all: "0, 2.2 sx1.012 sy1.03",
      "eye-left": "0, 1.5 b-3, 3.1 b3",
      "eye-right": "0, 1.4 b-3, 3 b3",
      "arm-left": "0, 2.2 r4",
      "arm-right": "0, 2.2 r-4",
    },
    looks: { eyes: "3.5 shut, 3.67 half", "snap-left": snaps(1.5, 1) },
  },
  // Half a claw, and he does not even look.
  hello: {
    seconds: 2.4,
    still: 0.55,
    parts: {
      all: "0, 0.14 q0.95 out, 0.42 q1.04 b-4 out, 1.4 q1.03 b-4, 1.7",
      "arm-left": "0.08, 0.26 r34 in, 1.66 r34, 1.86 out",
      "up-left":
        "0.26 r-36 y12, 0.44 r-2 y8 back, 0.64 r-16 y10, 0.84 y8, 1.04 r-16 y10, 1.24 y8, 1.5 r-4 y9, 1.66 r-36 y12 in",
      pupil: "0.7, 0.85 x12 out, 1.15 x12, 1.28 out",
      "eye-left": "0.1, 0.42 b-6 out, 1.4 b-4, 1.7",
      "eye-right": "0.1, 0.42 b-4 out, 1.4 b-2, 1.7",
    },
    looks: { left: "0.26 up, 1.66 rest", "snap-left": snaps(0.5, 3) },
  },
  // Looks sideways at the fish. Caught looking, he looks away.
  catch: {
    seconds: 3.2,
    still: 0.9,
    parts: {
      pupil:
        "0.2, 0.4 x17 y2 out, 1.35 x17 y2, 1.45 x8, 1.8 x8, 1.92 x-2 out, 2.8 x-2, 3",
      "eye-left":
        "0.2, 0.34 sy0.88 out, 0.6 sy1.3 b18 out, 1.35 sy1.32 b20, 1.46 sy0.8 out, 1.64 sy1.04, 1.8, 2 b-8 out, 2.7 b-8, 3",
      "eye-right":
        "0.2, 0.34 sy0.88 out, 0.6 sy1.42 b22 out, 1.35 sy1.44 b24, 1.46 sy0.8 out, 1.64 sy1.04, 1.8, 2 b-8 out, 2.7 b-8, 3",
      all: "0.2, 0.34 b-2 q0.97 out, 0.6 b8 q1.04 out, 1.35 b9 q1.04, 1.46 q0.93 out, 1.64 q1.02, 1.8, 2 b-7 out, 2.7 b-7, 3",
      blush: "1.42 o0, 1.6 o1, 2.6 o1, 3 o0",
      leg: taps(2, 3),
    },
    looks: { mouth: "1.95 whistle, 2.8 sulk" },
  },
  // He jumps for joy until he remembers who he is.
  record: {
    seconds: 4.4,
    still: 0.42,
    parts: {
      all: "0, 0.16 q0.86 out, 0.42 y-32 q1.1 out, 0.66 in, 0.76 q0.86 out, 1 y-26 q1.08 out, 1.22 in, 1.32 q0.9 out, 1.5 q1.02, 1.62, 1.8 q0.95, 2 b-8 q1.03 out, 3.6 b-8 q1.02, 4",
      legs: "0.16, 0.42 y-22 sy0.94 out, 0.66 in, 0.76, 1 y-17 sy0.94 out, 1.22 in",
      leg: taps(2.1, 6),
      "up-left":
        "0.16 b14, 0.42 b-20 out, 0.76 b16 out, 1 b-20 out, 1.32 b14 out, 1.8 b4",
      "up-right":
        "0.16 b-14, 0.42 b20 out, 0.76 b-16 out, 1 b20 out, 1.32 b-14 out, 1.8 b-4",
      "eye-left": "0.16, 0.42 sy1.15 out, 0.7 sy0.9, 1 sy1.12, 1.3 sy0.9, 1.5",
      "eye-right": "0.16, 0.42 sy1.15 out, 0.7 sy0.9, 1 sy1.12, 1.3 sy0.9, 1.5",
      blush: "1.4 o0, 1.6 o1, 3.6 o1, 4.2 o0",
    },
    looks: {
      left: "0.14 up, 1.84 rest",
      right: "0.14 up, 1.84 rest",
      "snap-left": snaps(0.3, 4),
      "snap-right": snaps(0.38, 4),
      eyes: "0.14 glad, 1.34 half, 1.95 shut, 3.4 half",
      mouth: "0.14 cheer, 1.36 sulk, 2.4 smile, 3.4 sulk",
    },
  },
  // Taps the floor with the key.
  wait: {
    seconds: 1.8,
    loops: true,
    still: 0,
    parts: {
      tap: "0, 0.18 y-14 r-6 b-6 out, 0.32 y1 b3 in, 0.5 y-14 r-6 b-6 out, 0.64 y1 b3 in, 0.82 y-14 r-6 b-6 out, 0.96 y1 b3 in, 1.1",
      all: "0, 0.18 q1.02, 0.32 q0.98, 0.5 q1.02, 0.64 q0.98, 0.82 q1.02, 0.96 q0.98, 1.2",
      pupil: "1.1, 1.2 x9 out, 1.5 x9, 1.6 out",
    },
    looks: { right: "0 knock", key: "0 none", "snap-right": "0 shut" },
  },
  // Points at the button, not that he cares.
  empty: {
    seconds: 5,
    loops: true,
    still: 0.5,
    parts: {
      point:
        "0.2, 0.36 y11 b7 out, 0.56 b-3, 0.72 y11 b7 out, 0.92 b-3, 1.08 y11 b7 out, 1.3",
      all: "0.1, 0.3 b3 out, 1.3 b3, 1.6 b-4 out, 4.5 b-4, 4.8",
      pupil: "0.1, 0.22 x15 y3 out, 1.4 x15 y3, 1.55 x-3 out, 4.6 x-3, 4.8",
      "eye-left": "0.1, 0.25 b8 out, 1.4 b8, 1.6 b-5 out, 4.6 b-5",
      "eye-right":
        "0.1, 0.25 sy1.12 b10 out, 1.4 sy1.12 b10, 1.6 b-5 out, 4.6 b-5",
      leg: taps(2.6, 3),
    },
    looks: {
      right: "0 point",
      eyes: "1.75 shut, 2.4 half",
      "snap-left": snaps(3.6, 2),
    },
  },
  // It was not him! Well, all right: he turns the key and it is mended.
  error: {
    seconds: 6.4,
    loops: true,
    still: 0.8,
    parts: {
      all: "0, 0.12 q0.9 out, 0.3 y-14 q1.07 out, 0.46 q0.94 in, 0.6 b-4, 0.76 b4, 0.92 b-4, 1.08 b4, 1.24 b-4, 1.4 b3, 1.6, 3.4, 3.55 q0.96 b3, 3.75, 4 q0.96 b3, 4.2, 4.45 q0.96 b3, 4.65",
      legs: "0.12, 0.3 y-8 out, 0.46 in",
      "eye-left":
        "0.1, 0.25 sy1.24 out, 0.5 sy1.12, 1.9 sy1.12, 2.1 sy0.9 out, 2.3",
      "eye-right":
        "0.1, 0.25 sy1.24 out, 0.5 sy1.12, 1.9 sy1.12, 2.1 sy0.9 out, 2.3",
      "up-left": alarm,
      "up-right": mirror(alarm),
      pupil: "2.1, 2.2 x-3, 3 x-3, 3.15 x14 y3 out, 4.9 x14 y3, 5.05 out",
      tap: "3.35, 3.55 r11 y4 out, 3.75, 4 r11 y4 out, 4.2, 4.45 r11 y4 out, 4.65",
      blush: "4.8 o0, 5.1 o1, 5.7 o1, 6.1 o0",
    },
    looks: {
      right: "0.12 up, 2.1 rest, 3.1 knock, 4.9 rest",
      left: "0.12 up, 2.1 rest",
      key: "3.1 none, 4.9 tucked",
      eyes: "0.12 wide, 2.1 half, 5 shut, 5.5 half",
      mouth: "0.12 shout, 2.1 sulk",
      "snap-left": snaps(0.4, 4),
      "snap-right": `${snaps(0.5, 4)}, 3.1 shut, 4.9 open`,
    },
  },
  whims: [
    // Dances when nobody looks, until he sees you.
    {
      seconds: 4.4,
      still: 0,
      parts: {
        pupil:
          "0.1, 0.25 x15 out, 0.7 x15, 0.85 x-3 out, 1.1 x-3, 2.75 x8, 3.2 x8, 3.35 x-3 out, 4 x-3, 4.2",
        all: "1.15, 1.3 q0.94 out, 1.5 y-6 b-10 q1.03 out, 1.7 q0.95, 1.9 y-6 b10 q1.03 out, 2.1 q0.95, 2.3 y-6 b-10 q1.03 out, 2.5 q0.95, 2.7 y-4 b8 out, 2.82 q0.96 out, 3",
        "arm-left":
          "1.2, 1.5 r46 out, 1.7 r12, 1.9 r46, 2.1 r12, 2.3 r46, 2.5 r12, 2.7 r40, 2.84 out",
        "arm-right":
          "1.2, 1.5 r-12, 1.7 r-46 out, 1.9 r-12, 2.1 r-46, 2.3 r-12, 2.5 r-46, 2.7 r-40, 2.84 out",
        "eye-left":
          "1.2, 1.5 b-14, 1.9 b14, 2.3 b-14, 2.7 b14, 2.82 sy0.84 out, 3.2 sy0.9, 3.35",
        "eye-right":
          "1.2, 1.5 b-14, 1.9 b14, 2.3 b-14, 2.7 b14, 2.82 sy0.84 out, 3.2 sy0.9, 3.35",
        blush: "2.85 o0, 3.05 o1, 3.8 o1, 4.2 o0",
      },
      looks: {
        eyes: "1.15 glad, 2.8 half",
        mouth: "1.15 smile, 2.8 sulk, 3.35 whistle, 4 sulk",
        "snap-left": snaps(1.4, 5),
      },
    },
    // Keeps an eye on you, only one.
    {
      seconds: 3,
      still: 0,
      parts: {
        "eye-right":
          "0.2, 0.32 sy0.9 out, 0.55 sy1.5 b12 out, 1 sy1.46 b-6, 1.5 sy1.5 b12, 1.7 sy0.94 out, 1.9",
        "eye-left": "0.2, 0.45 sy0.8 out, 1.5 sy0.8, 1.7 out",
        pupil: "0.5, 0.65 x12 out, 1 x-2, 1.45 x12, 1.6",
        leg: taps(2, 2),
      },
    },
    // Hitches the key up his back: it weighs more than he says.
    {
      seconds: 3.2,
      still: 0,
      parts: {
        all: "0.5, 0.72 q0.93 out, 0.92 y-9 q1.05 out, 1.1 q0.95 in, 1.3, 1.52 q0.94 out, 1.7 y-7 q1.04 out, 1.88 q0.96 in, 2.1",
        legs: "0.72, 0.92 y-5 sy0.97 out, 1.1 in, 1.52, 1.7 y-4 sy0.97 out, 1.88 in",
        key: "0.5, 0.72 y6 r1 out, 0.94 y-18 r-4 out, 1.14 y4 r2 in, 1.3, 1.52 y5 r1 out, 1.72 y-13 r-3 out, 1.9 y3 r1 in, 2.1",
        pupil: "0.25, 0.4 x13 y-4 out, 2.1 x13 y-4, 2.25 out",
      },
      looks: {
        right: "0.3 hold, 2.4 rest",
        "snap-right": "0.3 shut, 2.4 open",
        eyes: "0.7 shut, 1.2 half, 1.5 shut, 2 half",
      },
    },
  ],
};
