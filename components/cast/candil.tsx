import type { Hat, SkinOf } from "@/data/rewards";

import { beat, mirror } from "../ink/move";
import { Looks, Oval, Part, Shape } from "../ink/parts";
import { HatOn } from "./hats";
import type { Moves } from "./moves";

const skins: Record<
  SkinOf<"candil">,
  { back: string; shine: string; belly: string; fins: string }
> = {
  candil: {
    back: "#36abae",
    shine: "#7ccfcb",
    belly: "#d3eeea",
    fins: "#21797f",
  },
  abyss: {
    back: "#63669c",
    shine: "#9598c6",
    belly: "#d5d6ec",
    fins: "#424573",
  },
  anglersand: {
    back: "#bd9365",
    shine: "#dfc09a",
    belly: "#f5e8d4",
    fins: "#8c6844",
  },
};

// The lip goes from cheek to cheek, and the jaw is what is under it.
const lips = {
  shy: "M46 180C60 165 92 172 128 172C164 172 196 165 210 180",
  smile: "M46 166C60 180 92 189 128 189C164 189 196 180 210 166",
  open: "M46 176C58 198 92 214 128 214C164 214 198 198 210 176",
};
const under =
  "C212 194 206 210 194 220C176 233 152 238 128 238C104 238 80 233 62 220C50 210 44 194 46 178Z";
const teeth = {
  shy: "M68 172L77 152L87 171ZM104 172L111 159L119 172ZM169 171L179 152L188 172Z",
  smile:
    "M66 177L77 158L87 183ZM104 189L112 174L120 190ZM168 184L179 159L190 176Z",
  open: "M68 196L78 174L89 205ZM104 212L112 196L120 214ZM167 205L178 174L188 196Z",
};

/** The anglerfish: afraid of the dark, so he takes a lamp everywhere. */
export function Candil({
  hat,
  skin = "candil",
}: {
  hat?: Hat;
  skin?: SkinOf<"candil">;
}) {
  const { back, shine, belly, fins } = skins[skin];
  return (
    <Part name="all" at={[128, 238]}>
      <path
        fill={back}
        d="M128 74C82 74 44 106 40 150C38 176 46 204 62 220C80 233 104 238 128 238C152 238 176 233 194 220C210 204 218 176 216 150C212 106 174 74 128 74Z"
      />
      <path
        stroke="none"
        fill={shine}
        d="M56 128C64 106 86 92 110 88C92 96 76 108 68 126C64 134 53 136 56 128Z"
      />
      <path
        className="fill-deep"
        stroke="none"
        d="M46 178C60 164 92 170 128 170C164 170 196 164 210 178C200 214 170 224 128 224C86 224 56 214 46 178Z"
      />
      <Shape
        of="mouth"
        stroke="none"
        fill={belly}
        keys={{
          shy: lips.shy + under,
          smile: lips.smile + under,
          open: lips.open + under,
        }}
      />
      <Shape of="mouth" className="fill-white" strokeWidth="6" keys={teeth} />
      <Shape of="mouth" keys={lips} />
      <path d="M46 178C44 194 50 210 62 220C80 233 104 238 128 238C152 238 176 233 194 220C206 210 212 194 210 178" />

      <Part name="face" at={[128, 126]}>
        <Looks
          of="eyes"
          shy={
            <>
              <Eyeballs />
              <path
                fill={back}
                d="M69 121A25 25 0 0 1 107 102ZM149 102A25 25 0 0 1 187 121Z"
              />
            </>
          }
          wide={<Eyeballs />}
          shut={<path d="M74 126Q94 142 114 126M142 126Q162 142 182 126" />}
          glad={<path d="M74 132Q94 104 114 132M142 132Q162 104 182 132" />}
        />
      </Part>

      <Part name="stalk" at={[128, 78]} loose={0.7}>
        <Shape
          of="stalk"
          className="dark:stroke-ink"
          keys={{
            right: "M128 78C120 36 146 4 182 4C208 4 218 14 218 28",
            left: "M128 78C136 36 110 4 74 4C48 4 38 14 38 28",
          }}
        />
      </Part>
      <HatOn hat={hat} at={[122, 86]} size={0.92} tilt={-5} />
      <Part name="lamp" at={[218, 28]} hangs="stalk" loose={1}>
        <Looks
          of="light"
          on={
            <>
              <Part name="rays" at={[218, 48]}>
                <path
                  className="stroke-sun"
                  d="M218 78V89M197 69L189 77M239 69L247 77M188 48H177M248 48H259M197 27L189 19M239 27L247 19"
                  strokeWidth="7"
                />
              </Part>
              <Oval at={[218, 48]} r={20} className="fill-sun" />
              <path
                className="stroke-white"
                d="M208 45Q210 38 216 36"
                strokeWidth="6"
              />
            </>
          }
          off={<Oval at={[218, 48]} r={20} fill="#5d7888" />}
        />
      </Part>

      <Part name="fin-left" at={[58, 188]} loose={0.6}>
        <path
          fill={fins}
          d="M62 172C44 160 18 166 10 186C16 204 42 210 62 202C69 193 69 181 62 172Z"
        />
        <path d="M26 187L42 186" strokeWidth="6" />
      </Part>
      <Part name="fin-right" at={[198, 188]} loose={0.6}>
        <path
          fill={fins}
          d="M194 172C212 160 238 166 246 186C240 204 214 210 194 202C187 193 187 181 194 172Z"
        />
        <path d="M230 187L214 186" strokeWidth="6" />
      </Part>
    </Part>
  );
}

function Eyeballs() {
  return (
    <>
      <g className="fill-white">
        <Oval at={[94, 124]} r={25} />
        <Oval at={[162, 124]} r={25} />
      </g>
      <Part name="pupils" at={[128, 127]} gaze={9}>
        <path d="M99 128h.01M157 128h.01" strokeWidth="23" />
        <path
          className="stroke-white"
          d="M103 123h.01M161 123h.01"
          strokeWidth="8"
        />
      </Part>
    </>
  );
}

const fidget = "0, 0.5 r10, 0.8 r4, 1.1 r10, 1.4, 2.8, 3.1 r-8, 3.6";
const hide = (from: number, to: number) =>
  `${from}, ${from + 0.22} x16 y-34 r134 sx1.3 out, ${to} x16 y-34 r134 sx1.3, ${to + 0.3}`;
const shiver = (from: number, to: number) =>
  beat(to - from, 0.07, "x-2.5", "x2.5")
    .split(", ")
    .map((step) => {
      const [at, pose] = step.split(" ");
      return `${from + Number(at)} ${pose} linear`;
    })
    .join(", ");

// He startles at everything, and he likes everything.
export const candil: Moves = {
  idle: {
    seconds: 4.4,
    still: 0,
    parts: {
      all: "0, 2.2 sx1.015 sy1.035",
      stalk: "0, 1.1 b6, 2.2, 3.3 b-6, 4.4",
      "fin-left": fidget,
      "fin-right": mirror(fidget),
    },
    looks: { eyes: "2.6 shut, 2.76 shy, 2.9 shut, 3.06 shy" },
  },
  // He is a bit shy.
  hello: {
    seconds: 2.8,
    still: 1,
    parts: {
      all: "0, 0.22 q0.86 out, 0.5 q0.9, 0.78 q1.06 b4 back, 1 q1.02 b4, 1.9 q1.02 b4, 2.2",
      "fin-left": `${hide(0, 0.5)}, 1 r-6, 2.2`,
      "fin-right":
        "0, 0.22 x-16 y-34 r-134 sx1.3 out, 0.5 x-16 y-34 r-134 sx1.3, 0.8 r-62 out, 0.98 r-28, 1.16 r-66, 1.34 r-28, 1.52 r-66, 1.7 r-28, 2",
      stalk: "0, 0.22 b-16 out, 0.5 b-16, 0.8 b10 out, 1.1, 1.8, 2.2",
      pupils: "0.2, 0.5 y5, 0.8, 1.7, 1.9 x-5 y6 out, 2.4 x-5 y6, 2.6",
      face: "0, 0.22 y12 out, 0.5 y12, 0.76 y-3 out, 1",
    },
    looks: {
      eyes: "0.06 shut, 0.45 wide, 1.2 glad, 1.75 shy",
      mouth: "0.7 smile 0.2, 2.1 shy 0.2",
    },
  },
  // The lamp has an idea.
  catch: {
    seconds: 2.2,
    still: 0.5,
    parts: {
      all: "0, 0.14 q0.88 out, 0.36 y-18 q1.09 out, 0.56 in, 0.66 q0.88 out, 0.84 q1.04, 1.02",
      stalk: "0, 0.14 b-14 out, 0.34 b12 out, 0.6 b-8, 0.85",
      rays: "0.14 s0.7, 0.32 s1.35 r10 back, 0.5 s1.1, 0.68 s1.3 r-6, 0.86 s1.1, 1.04 s1.25 r8, 1.6",
      "fin-left": "0, 0.14 r-20 out, 0.36 r58 out, 0.66 r-10, 0.95",
      "fin-right": "0, 0.14 r20 out, 0.36 r-58 out, 0.66 r10, 0.95",
    },
    looks: {
      eyes: "0.12 glad, 1.6 shy",
      mouth: "0.14 smile, 1.7 shy 0.2",
      light: "0.06 off, 0.2 on",
    },
  },
  // So much light that he has to look away.
  record: {
    seconds: 3.8,
    still: 2.3,
    parts: {
      all: "0, 0.16 q0.9 out, 0.36 q1.08 y-8 out, 0.56 q0.9 b-5 out, 1.5 q0.92 b-5, 1.75 q1.04 out, 1.95 q0.9 out, 2.2 y-24 q1.1 out, 2.44 in, 2.54 q0.88 out, 2.74 q1.04, 2.95",
      stalk:
        "0, 0.16 b-10 out, 0.4 b14 out, 0.7 b4, 1.9 b4, 2.2 b14 out, 2.54 b-8, 2.8",
      rays: `0.14 s0.5, 0.36 s1.7 r12 back, 0.6 s1.4 r-10, 0.85 s1.7 r12, 1.1 s1.4 r-10, 1.35 s1.7 r12, 1.6 s1.4 r-10, 1.85 s1.6 r12, 2.2 s1.75 r-10, 2.6 s1.4 r8, 3.2`,
      "fin-left": `0.3, 0.52 x20 y-38 r134 sx1.4 out, 1.15 x20 y-38 r134 sx1.4, 1.3 x12 y-20 r122 sx1.3, 1.5 x12 y-20 r122 sx1.3, 1.75 out, 1.95 r-20 out, 2.2 r62 out, 2.54 r-10, 2.8`,
      "fin-right": `0.3, 0.52 x-20 y-38 r-134 sx1.4 out, 1.5 x-20 y-38 r-134 sx1.4, 1.75 out, 1.95 r20 out, 2.2 r-62 out, 2.54 r10, 2.8`,
      face: "0.3, 0.55 x-5 y5 out, 1.5 x-5 y5, 1.8",
    },
    looks: {
      eyes: "0.14 wide, 0.44 shut, 1.2 wide, 1.9 glad, 3.2 shy",
      mouth: "0.2 open, 0.5 shy, 1.7 open 0.2, 3 smile 0.2, 3.5 shy 0.2",
    },
  },
  // One, two, one: it is how lamps wait.
  wait: {
    seconds: 3,
    loops: true,
    still: 0,
    parts: {
      all: "0 q0.98, 0.16 q1.03 out, 0.5 q0.98, 0.66 q1.03 out, 1, 1.5 q0.98, 1.66 q1.04 out, 2.2, 3 q0.98",
      stalk:
        "0, 0.16 b5 out, 0.5, 0.66 b5 out, 1, 1.5, 1.66 b8 out, 2.4 b-3, 3",
      rays: "0 s0.7, 0.16 s1.25 out, 0.4 s1, 0.5 s0.7, 0.66 s1.25 out, 0.9 s1, 1.5 s0.7, 1.66 s1.35 out, 2.4 s1, 3",
      pupils: "0 x6 y-6, 2.1 x6 y-6, 2.25, 2.7, 2.85 x6 y-6 out, 3 x6 y-6",
      "fin-left": "0, 0.7 r8, 1.4, 2.2 r8, 3",
      "fin-right": "0, 0.7 r-8, 1.4, 2.2 r-8, 3",
    },
    looks: {
      light: "0 on, 0.36 off, 0.5 on, 0.86 off, 1.5 on, 2.7 off",
      eyes: "2.15 shut, 2.27 shy",
    },
  },
  // He lights here and there, and there is nobody.
  empty: {
    seconds: 6.4,
    loops: true,
    still: 0.9,
    parts: {
      stalk:
        "0, 0.2 b10 out, 0.6 b-6 out, 1.6 b-4, 2.05 b24 back, 3 b20, 3.4 back",
      lamp: "0.2, 0.5 x-180 back, 1.6 x-180, 1.9 back",
      pupils:
        "0, 0.5 x-9 y-3 out, 1.6 x-9 y-3, 1.95 x9 y-3 out, 3 x9 y-3, 3.3 out, 5.9",
      face: "0, 0.5 x-10 out, 1.6 x-10, 2 x10 out, 3 x10, 3.35 out",
      all: "0, 0.2 b3 out, 0.6 b-7 out, 1.6 b-7, 2 b7 out, 3 b7, 3.4 out, 3.7, 3.95 q1.05 out, 4.7 q1.05, 5 q0.96 out, 5.3",
      "fin-left": "0.3, 0.6 r18, 1.6 r18, 2, 3.7, 3.95 r64 out, 4.7 r64, 5",
      "fin-right":
        "1.8, 2.1 r-18, 3 r-18, 3.4, 3.7, 3.95 r-64 out, 4.7 r-64, 5",
    },
    looks: {
      stalk: "0.2 left 0.3, 1.6 right 0.3",
      eyes: "1.7 shut, 1.84 shy, 3.12 shut, 3.28 shy, 5.1 shut, 5.26 shy",
      mouth: "3.8 smile 0.2, 5 shy 0.2",
    },
  },
  // The lamp goes out!
  error: {
    seconds: 6,
    loops: true,
    still: 0.9,
    parts: {
      all: `0, 0.12 q0.94 out, 0.3 q1.06 out, 0.5 q0.95, ${shiver(0.55, 1.9)}, 2, 2.2 b-6, 2.35 b6, 2.5 b-6, 2.65 b6, 2.8, 3 q1.05 out, 3.3 q0.92 out, 3.8 q0.94, 4.2`,
      stalk:
        "0, 0.3 b-10 out, 0.6, 2, 2.2 b30 out, 2.35 b-34, 2.5 b30, 2.65 b-34, 2.8 b10, 3.05",
      pupils:
        "0.3, 0.45 x6 y-7 out, 0.9 x6 y-7, 1.05 x-9 out, 1.4 x-9, 1.5 x9 out, 1.85 x9, 2 x6 y-7 out, 3 x6 y-7, 3.2",
      rays: "2.9 s0.5, 3.05 s1.4 back, 3.4",
      "fin-left":
        "0.4, 0.6 x14 y-6 r120 sx1.15 out, 1.9 x14 y-6 r120 sx1.15, 2.1, 3.2, 3.5 r-14 out, 4.1",
      "fin-right":
        "0.4, 0.6 x-14 y-6 r-120 sx1.15 out, 1.9 x-14 y-6 r-120 sx1.15, 2.1, 3.2, 3.5 r14 out, 4.1",
    },
    looks: {
      light:
        "0.1 off, 0.18 on, 0.26 off, 0.38 on, 0.44 off, 2.55 on, 2.62 off, 2.92 on, 5.9 on",
      eyes: "0.28 wide, 3.15 shut, 4 shy, 5 shut, 5.16 shy",
      mouth: "0.3 open, 0.6 shy, 3.05 smile 0.2, 4.6 shy 0.3",
    },
  },
  whims: [
    // He plays with his lamp, like a cat.
    {
      seconds: 3.6,
      still: 0,
      parts: {
        pupils:
          "0, 0.2 x8 y-8 out, 0.75 x8 y-8, 0.95 x9 y-3, 1.2 x3 y-9, 1.5 x9 y-3, 1.8 x3 y-9, 2.1 x8 y-6, 2.8 x8 y-6, 3",
        "fin-right":
          "0.35, 0.55 r24 out, 0.78 x10 y-50 r-88 sx1.5 out, 1, 1.35, 1.55 r24 out, 1.78 x10 y-50 r-88 sx1.5 out, 2",
        stalk:
          "0.74, 0.92 b26 out, 1.2 b-16, 1.45 b8, 1.74, 1.92 b30 out, 2.2 b-18, 2.5 b9, 2.8",
        all: "0.3, 0.55 q0.95 out, 0.78 q1.05 b5 out, 1.05, 1.5 q0.95, 1.78 q1.05 b5 out, 2.05",
      },
      looks: { mouth: "0.8 smile, 3 shy 0.2", eyes: "2.2 glad, 2.85 shy" },
    },
    // He falls asleep, and so does the lamp.
    {
      seconds: 5,
      still: 0,
      parts: {
        all: "0, 1 sy0.97, 1.8 sy1, 2.6 sx1.02 sy0.93, 3.3 sx1.02 sy0.93, 3.46 y-16 q1.12 out, 3.64 in, 3.74 q0.9 out, 3.95",
        stalk: "0, 1.8 b10, 2.7 b34, 3.3 b34, 3.46 b-16 out, 3.8 b8, 4.1",
        pupils: "3.4 y0, 3.6 x-9, 3.9 x-9, 4 x9 out, 4.3 x9, 4.5",
        rays: "0, 1.4 s0.8, 2.3 s0.5, 3.44 s1.5 out, 3.8",
        face: "0, 1.8 y2, 2.6 y7, 3.3 y7, 3.46 y-4 out, 3.8",
      },
      looks: {
        eyes: "0.8 shut, 1.3 shy, 1.9 shut, 3.4 wide, 4.3 shy",
        light: "2.4 off, 3.42 on",
      },
    },
  ],
};
