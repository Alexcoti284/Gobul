import type { ReactNode } from "react";

import type { Moves } from "./move";
import { Limb, Looks, Part } from "./parts";

const light = "#f0a18b";

const claw = (
  <>
    <path
      className="fill-coral"
      d="M-24 22C-40 0 -34 -36 -2 -46C-8 -32 -6 -20 2 -12C8 -26 18 -34 32 -34C40 -10 30 18 8 28C-4 32 -18 30 -24 22Z"
    />
    <path d="M-20 -14C-19 -22 -16 -27 -13 -30" stroke={light} strokeWidth="7" />
  </>
);

const keyShape =
  "M-6 0H78M0 0V18M17 0V13M79 0A15 15 0 0 1 109 0A15 15 0 0 1 79 0";
const key = (
  <>
    <path d={keyShape} strokeWidth="21" />
    <path d={keyShape} strokeWidth="8" className="stroke-sun" />
  </>
);

const legs = [
  "M52 186Q24 196 18 222",
  "M66 198Q44 212 42 234",
  "M84 208Q72 222 72 240",
  "M204 186Q232 196 238 222",
  "M190 198Q212 212 214 234",
];

function Eye({ name, x }: { name: string; x: 96 | 160 }) {
  const isLeft = x === 96;
  const circle = (r: number, children?: ReactNode) => (
    <>
      <circle
        className={children ? "fill-white" : "fill-coral"}
        cx={x}
        cy="60"
        r={r}
      />
      {children}
    </>
  );
  return (
    <Part name={name} at={[x, 110]}>
      <Limb
        d={isLeft ? "M100 112L96 70" : "M156 112L160 70"}
        colour="stroke-coral"
        width={10}
      />
      <Looks
        of="eyes"
        half={circle(
          20,
          <>
            <Part name="pupil">
              <path d={`M${x - 8} 66h.01`} strokeWidth="15" />
            </Part>
            <path
              className="fill-coral"
              d={`M${x - 20} 60A20 20 0 0 1 ${x + 20} 60Z`}
            />
          </>,
        )}
        shut={
          <>
            {circle(20)}
            <path d={`M${x - 11} 61Q${x} 71 ${x + 11} 61`} />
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
    </Part>
  );
}

/** The crab who keeps the key of the chests: proud, and he would never admit
 *  that he likes helping. */
export function Cranc() {
  return (
    <>
      {legs.map((d) => (
        <Limb key={d} d={d} colour="stroke-coral-edge" width={6} />
      ))}
      <Part name="leg" at={[172, 208]}>
        <Limb
          d="M172 208Q184 222 184 240"
          colour="stroke-coral-edge"
          width={6}
        />
      </Part>

      <Part name="all" at={[128, 214]}>
        <Looks
          of="key"
          tucked={<g transform="translate(122 80) rotate(-36)">{key}</g>}
          none={null}
        />
        <Eye name="eye-left" x={96} />
        <Eye name="eye-right" x={160} />
        <path
          className="fill-coral"
          d="M36 150C36 108 76 94 128 94C180 94 220 108 220 150C220 192 182 214 128 214C74 214 36 192 36 150Z"
        />
        <g stroke="none" fill={light}>
          <path d="M56 134C62 117 82 107 108 104C88 111 76 118 68 132C64 140 53 142 56 134Z" />
          <ellipse cx="78" cy="136" rx="10" ry="6" />
          <ellipse cx="178" cy="136" rx="10" ry="6" />
        </g>
        <Part name="blush" at={[128, 134]} isHidden>
          <g stroke="none" fill="#f9c4b6">
            <ellipse cx="78" cy="135" rx="16" ry="10" />
            <ellipse cx="178" cy="135" rx="16" ry="10" />
          </g>
        </Part>
        <Looks
          of="mouth"
          sulk={<path d="M110 142Q119 133 128 140Q137 133 146 142" />}
          smile={<path d="M114 135Q129 150 146 133" />}
          shout={
            <path
              className="fill-deep"
              d="M108 164C110 142 146 142 148 164C140 158 116 158 108 164Z"
            />
          }
        />

        <Looks
          of="right"
          crossed={
            <>
              <Limb
                d="M214 158C218 190 186 206 132 194"
                colour="stroke-coral"
                width={14}
              />
              <g transform="translate(92 180) rotate(-50) scale(1.05)">
                {claw}
              </g>
            </>
          }
          up={
            <Part name="up-right" at={[208, 158]}>
              <Limb
                d="M206 160C228 152 236 134 230 112"
                colour="stroke-coral"
                width={14}
              />
              <g transform="translate(228 88) scale(-1 1) rotate(-14) scale(1.12)">
                {claw}
              </g>
            </Part>
          }
          point={
            <Part name="point" at={[210, 158]}>
              <Limb
                d="M208 158C232 156 244 170 240 190"
                colour="stroke-coral"
                width={14}
              />
              <g transform="translate(236 212) rotate(186)">{claw}</g>
            </Part>
          }
          knock={
            <Part name="tap" at={[210, 158]}>
              <g transform="translate(228 236) rotate(-84) scale(.72)">{key}</g>
              <Limb
                d="M208 158C228 152 240 146 240 138"
                colour="stroke-coral"
                width={14}
              />
              <g transform="translate(234 150) rotate(196) scale(.9)">{claw}</g>
            </Part>
          }
        />
        <Looks
          of="left"
          crossed={
            <>
              <Limb
                d="M42 158C38 192 74 208 126 200"
                colour="stroke-coral"
                width={14}
              />
              <Part name="claw" at={[143, 203]}>
                <g transform="translate(166 184) scale(-1 1) rotate(-50) scale(1.05)">
                  {claw}
                </g>
              </Part>
            </>
          }
          up={
            <Part name="up-left" at={[48, 158]}>
              <Limb
                d="M50 160C28 152 20 134 26 112"
                colour="stroke-coral"
                width={14}
              />
              <g transform="translate(28 88) rotate(-14) scale(1.12)">{claw}</g>
            </Part>
          }
        />
      </Part>
    </>
  );
}

const tapping =
  "0.2, 0.3 r-20 out, 0.42 in, 0.55 r-20 out, 0.67 in, 0.8 r-20 out, 0.92 in";

// He gives as little as he can, until something slips out.
export const cranc: Moves = {
  idle: {
    seconds: 4.4,
    still: 0,
    parts: {
      leg: `${tapping}, 2.4, 2.5 r-20 out, 2.62 in, 2.75 r-20 out, 2.87 in, 3 r-20 out, 3.12 in`,
      all: "0, 2.2 sy1.02",
      pupil: "1.5, 1.65 x11 out, 2 x11, 2.15 out",
    },
    looks: { eyes: "3.5 shut, 3.65 half" },
  },
  // Half a claw, and he does not even look.
  hello: {
    seconds: 2.4,
    still: 0.7,
    parts: {
      claw: "0.2, 0.45 r-46 out, 0.7 r-34, 0.95 r-46, 1.2 r-34, 1.4 r-34, 1.7",
      pupil: "0.7, 0.85 x12 out, 1.15 x12, 1.28 out",
      all: "0.2, 0.5 sy1.02, 1.4 sy1.02, 1.7",
    },
  },
  // Looks sideways at the fish. Caught looking, he looks away.
  catch: {
    seconds: 3,
    still: 0.8,
    parts: {
      pupil:
        "0.2, 0.4 x17 y2 out, 1.35 x17 y2, 1.45 x8, 1.75 x8, 1.87 x-2 out, 2.7 x-2",
      "eye-left": "0.25, 0.5 y-9 r5 out, 1.35 y-9 r5, 1.47 y3 out, 1.8 y3, 2",
      "eye-right":
        "0.25, 0.5 y-13 r7 out, 1.35 y-13 r7, 1.47 y3 out, 1.8 y3, 2",
      all: "0.25, 0.55 r3 out, 1.35 r3, 1.5 out, 1.75, 1.95 r-4 out, 2.5 r-4, 2.8",
      blush: "1.4 o0, 1.6 o1, 2.5 o1, 2.9 o0",
      leg: "1.9, 2 r-20 out, 2.1 in, 2.2 r-20 out, 2.3 in, 2.4 r-20 out, 2.5 in",
    },
  },
  // As if nothing. The blush, the leg and half a smile give him away.
  record: {
    seconds: 3.8,
    still: 1.8,
    parts: {
      all: "0.1, 0.4 r-7 out, 1.2 r-7, 1.4 r-7 y-3, 1.55 r-7, 1.7 r-7 y-3, 1.85 r-7, 2 r-7 y-3, 2.15 r-7, 2.9 r-7, 3.3",
      blush: "0.3 o0, 0.8 o1, 3 o1, 3.6 o0",
      leg: "0.5, 0.58 r-20 out, 0.68 in, 0.76 r-20 out, 0.86 in, 0.94 r-20 out, 1.04 in, 1.12 r-20 out, 1.22 in, 1.3 r-20 out, 1.4 in, 1.48 r-20 out, 1.58 in, 1.66 r-20 out, 1.76 in, 1.84 r-20 out, 1.94 in, 2.02 r-20 out, 2.12 in",
      claw: "1.2, 1.4 r-10, 1.55, 1.7 r-10, 1.85, 2 r-10, 2.15",
    },
    looks: {
      eyes: "0.2 shut, 2.6 half",
      mouth: "1.2 smile, 2.6 sulk",
    },
  },
  // Taps the floor with the key.
  wait: {
    seconds: 1.8,
    loops: true,
    still: 0,
    parts: {
      tap: "0, 0.18 y-12 r-4 out, 0.32 in, 0.5 y-12 r-4 out, 0.64 in, 0.82 y-12 r-4 out, 0.96 in",
      all: "0, 0.32 sy0.99, 0.5, 0.64 sy0.99, 0.82, 0.96 sy0.99, 1.2",
      pupil: "1.1, 1.2 x9 out, 1.5 x9, 1.6 out",
    },
    looks: { right: "0 knock", key: "0 none" },
  },
  // Points at the button, not that he cares.
  empty: {
    seconds: 5,
    loops: true,
    still: 0.5,
    parts: {
      point: "0.2, 0.36 y9 out, 0.56, 0.72 y9 out, 0.92, 1.08 y9 out, 1.3",
      pupil: "0.1, 0.22 x15 y3 out, 1.4 x15 y3, 1.55 x-3 out, 4.6 x-3, 4.8",
      "eye-right": "0.1, 0.25 y-5 out, 1.4 y-5, 1.55",
      leg: "2.6, 2.7 r-20 out, 2.82 in, 2.95 r-20 out, 3.07 in, 3.2 r-20 out, 3.32 in",
    },
    looks: { right: "0 point", eyes: "1.75 shut, 2.4 half" },
  },
  // It was not him! Well, all right: he turns the key and it is mended.
  error: {
    seconds: 6.4,
    loops: true,
    still: 0.8,
    parts: {
      all: "0.1, 0.25 y-9 out, 0.42 in, 0.55 r-2, 0.7 r2, 0.85 r-2, 1 r2, 1.15 r-2, 1.3 r2, 1.45, 3.4, 3.55 sy0.97, 3.7, 4 sy0.97, 4.15, 4.45 sy0.97, 4.6",
      "eye-left": "0.1, 0.25 y-11 out, 2 y-11, 2.15",
      "eye-right": "0.1, 0.25 y-11 out, 2 y-11, 2.15",
      "up-left":
        "0.12, 0.3 r-6 out, 0.45 r7, 0.6 r-7, 0.75 r7, 0.9 r-7, 1.05 r7, 1.2 r-6, 1.4",
      "up-right":
        "0.12, 0.3 r6 out, 0.45 r-7, 0.6 r7, 0.75 r-7, 0.9 r7, 1.05 r-7, 1.2 r6, 1.4",
      pupil: "2.1, 2.2 x-3, 3 x-3, 3.15 x14 y3 out, 4.9 x14 y3, 5.05 out",
      tap: "3.35, 3.55 r9 y4, 3.75, 4 r9 y4, 4.2, 4.45 r9 y4, 4.65",
      blush: "4.8 o0, 5.1 o1, 5.7 o1, 6.1 o0",
    },
    looks: {
      right: "0.12 up, 2.1 crossed, 3.1 knock, 4.9 crossed",
      left: "0.12 up, 2.1 crossed",
      key: "3.1 none, 4.9 tucked",
      eyes: "0.12 wide, 2.1 half, 5 shut, 5.5 half",
      mouth: "0.12 shout, 2.1 sulk",
    },
  },
  whims: [
    // Dances when nobody looks, until he sees you.
    {
      seconds: 4.2,
      still: 0,
      parts: {
        pupil:
          "0.1, 0.25 x15 out, 0.7 x15, 0.85 x-3 out, 1.1 x-3, 2.75 x8, 3.1 x8, 3.25 x-3 out, 3.9 x-3",
        all: "1.2, 1.4 r-6 y-4, 1.6 r0, 1.8 r6 y-4, 2 r0, 2.2 r-6 y-4, 2.4 r0, 2.6 r5 y-4, 2.72 out",
        claw: "1.2, 1.4 r-30, 1.6 r-8, 1.8 r-30, 2 r-8, 2.2 r-30, 2.4 r-8, 2.6 r-30, 2.72",
        "eye-left":
          "1.2, 1.4 r-6, 1.8 r6, 2.2 r-6, 2.6 r6, 2.72 y3 out, 3.1 y3, 3.25",
        "eye-right":
          "1.2, 1.4 r-6, 1.8 r6, 2.2 r-6, 2.6 r6, 2.72 y3 out, 3.1 y3, 3.25",
        blush: "2.75 o0, 2.95 o1, 3.6 o1, 4 o0",
      },
      looks: { eyes: "1.15 shut, 2.72 half", mouth: "1.15 smile, 2.72 sulk" },
    },
    // Keeps an eye on you, only one.
    {
      seconds: 3,
      still: 0,
      parts: {
        "eye-right": "0.2, 0.45 y-14 out, 1.5 y-14, 1.7 out",
        "eye-left": "0.2, 0.45 y6 out, 1.5 y6, 1.7 out",
        pupil: "0.5, 0.65 x12 out, 1.45 x12, 1.6",
        leg: "2, 2.1 r-20 out, 2.22 in, 2.35 r-20 out, 2.47 in",
      },
    },
  ],
};
