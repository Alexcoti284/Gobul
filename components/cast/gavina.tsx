import type { Hat, SkinOf } from "@/data/rewards";

import type { Move } from "../ink/move";
import { Limb, Looks, Oval, Part } from "../ink/parts";
import { HatOn } from "./hats";
import type { Moves } from "./moves";

const skins: Record<
  SkinOf<"gavina">,
  { body: string; shade: string; wings: string; tail: string; beak: string }
> = {
  gavina: {
    body: "#ffffff",
    shade: "#dfebf1",
    wings: "#a9bfcb",
    tail: "#5d7888",
    beak: "#eebc56",
  },
  hooded: {
    body: "#ffffff",
    shade: "#dfebf1",
    wings: "#bccfd8",
    tail: "#3e5563",
    beak: "#cf5b45",
  },
  young: {
    body: "#f1e6d6",
    shade: "#dccbb4",
    wings: "#b0927a",
    tail: "#6f5748",
    beak: "#6d5a53",
  },
};

const wing = (fill: string) => (
  <path
    fill={fill}
    d="M0 0C-26 -8 -48 -30 -56 -64C-44 -62 -36 -58 -30 -52C-30 -60 -28 -66 -24 -72C-14 -66 -8 -58 -6 -48C-2 -54 2 -58 8 -60C20 -40 22 -14 18 6Z"
  />
);

const letter = (
  <>
    <path className="fill-white" d="M-22 -14H22V14H-22Z" strokeWidth="6" />
    <path d="M-22 -14L0 4L22 -14" strokeWidth="6" />
  </>
);

/** The gull who takes the post: she never stops and celebrates everything. */
export function Gavina({
  hat,
  skin = "gavina",
}: {
  hat?: Hat;
  skin?: SkinOf<"gavina">;
}) {
  const { body, shade, wings, tail, beak } = skins[skin];
  return (
    <>
      <Part name="all" at={[128, 238]}>
        <Part name="foot-left" at={[110, 214]}>
          <Limb d="M110 214V230" colour={beak} width={5} />
          <path fill={beak} d="M94 240C96 226 112 224 122 240Z" />
        </Part>
        <Part name="foot-right" at={[146, 214]}>
          <Limb d="M146 214V230" colour={beak} width={5} />
          <path fill={beak} d="M134 240C136 226 152 224 162 240Z" />
        </Part>
        <Part name="tail" at={[80, 196]} loose={1}>
          <path fill={tail} d="M74 184L34 200C30 206 38 214 46 212L82 208Z" />
        </Part>
        <Part name="wing-left" at={[80, 132]} loose={1}>
          <g transform="translate(80 132) rotate(-8)">{wing(wings)}</g>
        </Part>
        <Looks
          of="wing"
          usual="folded"
          spread={
            <Part name="wing-right" at={[178, 134]} loose={1}>
              <g transform="translate(178 134) scale(-1 1) rotate(-8)">
                {wing(wings)}
              </g>
            </Part>
          }
        />

        <Part name="crest" at={[130, 42]} loose={1}>
          {(!hat || hat === "none") && (
            <path
              fill={skin === "hooded" ? "#6b4a40" : body}
              d="M126 40C112 32 106 20 108 6C120 10 128 18 132 28C134 14 142 4 154 0C158 14 154 28 146 38Z"
            />
          )}
        </Part>
        <path
          fill={body}
          d="M78 92C78 56 102 36 132 36C162 36 182 56 182 92C182 112 192 130 192 160C192 200 166 220 128 220C90 220 64 200 64 160C64 130 78 112 78 92Z"
        />
        <path
          stroke="none"
          fill={shade}
          d="M70 168C74 196 98 212 128 212C156 212 176 202 184 180C186 206 160 216 128 216C92 216 68 198 70 168Z"
        />
        {skin === "hooded" && (
          <>
            <path
              stroke="none"
              fill="#6b4a40"
              d="M82 92C82 58 104 40 132 40C160 40 178 58 178 92C178 104 172 112 164 116C140 124 112 122 94 112C86 106 82 100 82 92Z"
            />
            <path
              className="fill-white"
              stroke="none"
              d="M122 55C133 55 137 66 136 76C135 88 129 94 122 94S109 88 108 76S111 55 122 55ZM154 52C165 52 169 63 168 73C167 85 161 91 154 91S141 85 140 73S143 52 154 52Z"
            />
          </>
        )}
        {skin === "young" && (
          <path
            stroke={wings}
            strokeWidth="7"
            d="M96 62h.01M112 52h.01M94 84h.01M88 108h.01M106 112h.01M170 122h.01M178 142h.01M170 160h.01M158 180h.01M176 178h.01M140 196h.01M122 202h.01"
          />
        )}

        <Limb d="M180 122C150 128 112 146 86 176" colour="#e67a5e" width={9} />
        <Part name="bag" at={[83, 180]} loose={0.7}>
          <Part name="mail" at={[83, 176]}>
            <path className="fill-white" d="M62 162L98 154L112 166V178H62Z" />
          </Part>
          <path
            className="fill-coral"
            d="M52 172H114V208Q114 216 106 216H60Q52 216 52 208Z"
          />
          <path d="M52 174L83 196L114 174" />
        </Part>

        <Part name="face" at={[138, 90]}>
          <Part name="jaw" at={[156, 100]}>
            <path
              fill={beak}
              d="M158 98C176 109 194 113 206 111C202 123 176 129 154 110Z"
            />
            <path
              className="fill-coral-edge"
              stroke="none"
              d="M160 92C180 84 202 86 213 97C208 109 194 112 182 110Z"
            />
            <path className="stroke-coral" d="M186 118h.01" strokeWidth="9" />
          </Part>
          <path
            fill={beak}
            d="M154 88C172 78 202 78 222 90C230 95 230 105 224 108C218 102 208 100 196 100C180 100 166 102 154 102Z"
          />
          <Part name="paper" at={[214, 104]} isHidden>
            <g transform="translate(216 124) rotate(8)">{letter}</g>
          </Part>
          <Looks
            of="eyes"
            open={
              <>
                <g className="fill-deep" stroke="none">
                  <Oval at={[122, 74]} r={10} ry={15} />
                  <Oval at={[154, 71]} r={10} ry={15} />
                </g>
                <Part name="shine" at={[138, 70]} gaze={4}>
                  <path
                    className="stroke-white"
                    d="M126 68h.01M158 65h.01"
                    strokeWidth="9"
                  />
                </Part>
              </>
            }
            shut={<path d="M112 76Q122 83 132 76M145 73Q154 80 163 73" />}
            happy={
              <path d="M112 80C116 65 131 65 135 80M145 78C149 63 161 63 165 78" />
            }
            wince={<path d="M114 65L132 75L114 85M164 62L148 72L164 82" />}
          />
        </Part>
        <HatOn hat={hat} at={[130, 47]} size={0.78} tilt={-4} />
        <Looks
          of="wing"
          folded={
            <path
              fill={wings}
              d="M182 128C200 140 202 172 186 190C170 188 158 172 160 152Z"
            />
          }
        />
      </Part>

      {["letter-1", "letter-2", "letter-3"].map((name) => (
        <Part key={name} name={name} at={[83, 160]} isHidden>
          <g transform="translate(83 160)">{letter}</g>
        </Part>
      ))}
      <Part name="heart" at={[212, 40]} isHidden>
        <path
          className="fill-coral"
          d="M212 58C182 38 180 14 195 10C204 8 211 13 212 21C213 13 220 8 229 10C244 14 242 38 212 58Z"
        />
      </Part>
    </>
  );
}

// All springs: down, up and down again.
export const gavina: Moves & Record<"love" | "mail" | "take", Move> = {
  // Hops where she stands and looks everywhere.
  idle: {
    seconds: 3.6,
    still: 0,
    parts: {
      all: "0.1, 0.25 q0.95 out, 0.45 y-10 q1.03 out, 0.65 in, 0.76 q0.95 out, 0.95, 2.7, 2.82 q0.96 out, 3 y-7 q1.02 out, 3.18 in, 3.28 q0.97 out, 3.45",
      face: "1.1, 1.25 x-13 out, 1.85 x-13, 2 x4 y-3 out, 2.6 x4 y-3, 2.75",
      crest:
        "0.25, 0.45 r-8, 0.65 r8, 0.85 r-4, 1.05, 2.85, 3 r-6, 3.2 r6, 3.4",
      "wing-left": "0.2, 0.42 r14 out, 0.65 r-8, 0.85",
      bag: "0.3, 0.5 y4 r3, 0.7 y-3 r-3, 0.95",
      tail: "0.4, 0.55 r-7, 0.7 r6, 0.85 r-5, 1",
    },
    looks: { eyes: "1.12 shut, 1.22 open, 1.88 shut, 1.98 open" },
  },
  hello: {
    seconds: 2.2,
    still: 0.4,
    parts: {
      all: "0, 0.14 q0.92 out, 0.38 y-20 q1.04 out, 0.6 in, 0.72 q0.92 out, 0.9",
      "wing-left":
        "0.05, 0.25 r28 out, 0.47 r-24, 0.7 r28, 0.92 r-24, 1.14 r28, 1.36 r-24, 1.7",
      jaw: "0.15, 0.3 r11 out, 0.45, 0.6 r11 out, 0.8, 0.95 r11 out, 1.25",
      crest: "0.1, 0.35 r-9, 0.6 r9, 0.8 r-5, 1",
      bag: "0.2, 0.4 y5 r4, 0.62 y-5 r-4, 0.9",
    },
    looks: { eyes: "0.15 happy, 1.5 open" },
  },
  catch: {
    seconds: 1.8,
    still: 0.5,
    parts: {
      all: "0, 0.15 q0.9 out, 0.5 y-38 q1.05 out, 0.85 in, 0.97 q0.9 out, 1.15 q1.02, 1.3",
      "wing-left":
        "0.1, 0.25 r24 out, 0.4 r-36, 0.55 r24, 0.7 r-36, 0.9 r-10, 1.1",
      "wing-right":
        "0.1, 0.25 r-24 out, 0.4 r36, 0.55 r-24, 0.7 r36, 0.9 r10, 1.1",
      "foot-left": "0.15, 0.3 r32 out, 0.72 r32, 0.86",
      "foot-right": "0.15, 0.3 r-32 out, 0.72 r-32, 0.86",
      jaw: "0.12, 0.3 r13 out, 0.8 r13, 1",
      bag: "0.15, 0.4 y7 r6, 0.85 y-9 r-6, 1 y3, 1.2",
      crest: "0.15, 0.45 r9, 0.85 r-10, 1.05 r5, 1.25",
    },
    looks: { wing: "0.1 spread, 1.1 folded", eyes: "0.12 happy, 1.3 open" },
  },
  // Three jumps, each one higher, and at the last one the letters fly.
  record: {
    seconds: 3.6,
    still: 1.75,
    parts: {
      all: "0, 0.12 q0.92 out, 0.36 y-20 out, 0.6 in, 0.7 q0.9 out, 1 y-38 out, 1.3 in, 1.42 q0.87 out, 1.8 y-60 q1.05 out, 2.18 in, 2.3 q0.87 out, 2.5 q1.03, 2.7",
      "wing-left":
        "0.08, 0.2 r24 out, 0.36 r-34, 0.52 r24, 0.68 r-34, 0.84 r24, 1 r-34, 1.16 r24, 1.3 r-34, 1.5 r26, 1.65 r-38, 1.8 r26, 1.95 r-38, 2.1 r26, 2.3 r-20, 2.6",
      "wing-right":
        "0.08, 0.2 r-24 out, 0.36 r34, 0.52 r-24, 0.68 r34, 0.84 r-24, 1 r34, 1.16 r-24, 1.3 r34, 1.5 r-26, 1.65 r38, 1.8 r-26, 1.95 r38, 2.1 r-26, 2.3 r20, 2.6",
      "foot-left":
        "0.12, 0.24 r28 out, 0.5 r28, 0.6, 0.72, 0.86 r32 out, 1.18 r32, 1.3, 1.44, 1.6 r36 out, 2.05 r36, 2.18",
      "foot-right":
        "0.12, 0.24 r-28 out, 0.5 r-28, 0.6, 0.72, 0.86 r-32 out, 1.18 r-32, 1.3, 1.44, 1.6 r-36 out, 2.05 r-36, 2.18",
      jaw: "0.1, 0.25 r14 out, 2.2 r14, 2.6",
      bag: "0.12, 0.36 y7, 0.6 y-6, 1 y8, 1.3 y-8, 1.42 y3, 1.6 y9 r10, 2.18 y-10 r-8, 2.4 y3, 2.6",
      crest: "0.1, 0.36 r9, 0.6 r-9, 1 r9, 1.3 r-9, 1.8 r10, 2.18 r-10, 2.5",
      "letter-1":
        "1.55 o0, 1.6 o1, 2.15 x-52 y-128 r-60 o1 out, 3.1 x-78 y40 r-200 o1 in, 3.2 x-78 y44 r-205 o0",
      "letter-2":
        "1.6 x10 o0, 1.65 x10 o1, 2.4 x42 y-190 r40 o1 out, 2.7 x44 y-196 r50 o0",
      "letter-3":
        "1.65 x20 o0, 1.7 x20 o1, 2.2 x118 y-124 r70 o1 out, 3.15 x150 y40 r240 o1 in, 3.25 x150 y44 r245 o0",
    },
    looks: { wing: "0.08 spread, 2.6 folded", eyes: "0.1 happy, 2.8 open" },
  },
  // Runs in place, late for everywhere.
  wait: {
    seconds: 0.72,
    loops: true,
    still: 0.18,
    parts: {
      all: "0 r4, 0.18 y-9 r3, 0.36 r4, 0.54 y-9 r5, 0.72 r4",
      "foot-left": "0, 0.18 y-12 r38, 0.36",
      "foot-right": "0.36, 0.54 y-12 r38",
      "wing-left": "0 r-20, 0.36 r4, 0.72 r-20",
      bag: "0 y-4 r-5, 0.18 y5 r3, 0.36 y-4 r5, 0.54 y5 r-3, 0.72 y-4 r-5",
      crest: "0 r-10, 0.18 r-3, 0.36 r-10, 0.54 r-3, 0.72 r-10",
      tail: "0 r5, 0.36 r-5, 0.72 r5",
    },
  },
  // Turns the bag over: nothing. Well, let us fill it!
  empty: {
    seconds: 5.2,
    loops: true,
    still: 0.9,
    parts: {
      bag: "0.2, 0.5 y-30 r-150 out, 0.7 y-24 r-142, 0.85 y-34 r-160, 1 y-24 r-142, 1.15 y-34 r-160, 1.3 y-24 r-142, 1.5 y-30 r-150, 1.9 out, 2.1 y3, 2.3",
      face: "0.25, 0.45 x-15 y8 out, 1.6 x-15 y8, 1.85 out",
      "wing-left":
        "0.2, 0.5 r-46 out, 1.5 r-46, 1.9, 2.5, 2.7 r28 out, 2.92 r-24, 3.14 r28, 3.36 r-24, 3.6",
      all: "2.3, 2.44 q0.92 out, 2.68 y-20 q1.04 out, 2.9 in, 3.02 q0.92 out, 3.2",
      jaw: "2.45, 2.6 r11 out, 2.8, 2.95 r11 out, 3.3",
      crest: "2.4, 2.65 r-9, 2.9 r9, 3.1 r-5, 3.3",
    },
    looks: {
      eyes: "1.62 shut, 1.75 open, 2.45 happy, 3.6 open, 4.6 shut, 4.72 open",
    },
  },
  // Shakes herself, laughs and is ready to try again.
  error: {
    seconds: 5.4,
    loops: true,
    still: 0.5,
    parts: {
      all: "0.1, 0.25 y3 q0.9 out, 0.9 y3 q0.9, 1 r-5, 1.1 r5, 1.2 r-5, 1.3 r5, 1.4 r-4, 1.5 r3, 1.65, 2, 2.15 y-7 out, 2.3 in, 2.45 y-7 out, 2.6 in, 2.75 y-7 out, 2.9 in",
      "wing-left":
        "0.1, 0.28 r-44 out, 0.95 r-44, 1.1 r-20, 1.25 r-40, 1.4 r-20, 1.65",
      face: "0.1, 0.25 y6 out, 0.95 y6, 1.1",
      jaw: "0.12, 0.28 r8 out, 0.9 r8, 1.05, 1.9, 2.1 r13 out, 2.9 r13, 3.2",
      crest: "0.1, 0.28 r-26 out, 0.95 r-26, 1.1 r12, 1.25 r-12, 1.4 r8, 1.6",
      bag: "0.95, 1.05 r9, 1.2 r-9, 1.35 r9, 1.5 r-6, 1.7",
    },
    looks: {
      eyes: "0.1 wince, 1.7 open, 1.95 happy, 3.2 open, 4.5 shut, 4.62 open",
    },
  },

  love: {
    seconds: 2.2,
    still: 0.9,
    parts: {
      all: "0, 0.14 q0.92 out, 0.4 y-14 q1.04 out, 0.62 in, 0.74 q0.94 out, 0.95",
      heart:
        "0.2 s0.2 o0, 0.25 s0.3 o1, 0.55 s1.1 o1 back, 0.8 s0.95 o1, 1.05 s1.1 o1, 1.3 s0.95 o1, 1.5 s1.05 o1, 1.9 y-26 s0.9 o0",
      face: "0.3, 0.5 x3 y-5 out, 1.6 x3 y-5, 1.9",
      "wing-left": "0.1, 0.35 r24 out, 0.6 r6, 0.85 r20, 1.1 r6, 1.35 r18, 1.7",
      crest: "0.1, 0.4 r-9, 0.65 r9, 0.9 r-4, 1.1",
    },
    looks: { eyes: "0.25 happy, 1.8 open" },
  },
  // One letter out of the bag, and off it goes.
  mail: {
    seconds: 2.2,
    still: 0.75,
    parts: {
      "letter-2":
        "0.25 y6 s0.8 o0, 0.3 y6 s0.8 o1, 0.65 x-30 y-112 r-12 o1 out, 0.95 x-28 y-106 r4 o1, 1.3 x62 y-196 r14 o1 out, 1.75 x230 y-236 r26 o1 in, 1.8 x236 y-238 r26 o0",
      "wing-left":
        "0.1, 0.4 r-30 out, 0.7 r22 out, 1, 1.15 r28 out, 1.35 r-16, 1.55 r24, 1.8",
      face: "0.15, 0.3 x-12 y6 out, 0.42 x-12 y6, 0.65 x-12 y-5 out, 0.95 x-12 y-5, 1.3 x5 y-8, 1.6 x5 y-8, 1.9",
      bag: "0.2, 0.35 y4 r-5, 0.5 y-5 r4, 0.75",
      all: "0.85, 0.98 q0.93 out, 1.2 y-16 q1.03 out, 1.42 in, 1.54 q0.94 out, 1.75",
      jaw: "1, 1.15 r11 out, 1.4, 1.55 r11 out, 1.8",
    },
    looks: { eyes: "1 happy, 1.75 open" },
  },
  // Flies away with it and comes back without it.
  take: {
    seconds: 3.2,
    still: 0.35,
    parts: {
      paper: "0 o1, 1.6 o1, 1.62 o0",
      all: "0, 0.15 y-3, 0.3 y3, 0.45 q0.86 out, 0.75 x10 y-60 r6, 1.35 x120 y-330 r14 in, 1.7 x-30 y-330, 2.3 y-10 out, 2.45 in, 2.58 q0.92 out, 2.8",
      "wing-left":
        "0.35, 0.5 r26 out, 0.65 r-40, 0.8 r26, 0.95 r-40, 1.1 r26, 1.25 r-40, 1.4 r26, 1.7 r-40, 1.85 r26, 2 r-40, 2.15 r26, 2.35 r-30, 2.6",
      "wing-right":
        "0.35, 0.5 r-26 out, 0.65 r40, 0.8 r-26, 0.95 r40, 1.1 r-26, 1.25 r40, 1.4 r-26, 1.7 r40, 1.85 r-26, 2 r40, 2.15 r-26, 2.35 r30, 2.6",
      "foot-left": "0.45, 0.65 r34 out, 2.3 r34, 2.45",
      "foot-right": "0.45, 0.65 r-34 out, 2.3 r-34, 2.45",
    },
    looks: { wing: "0.35 spread, 2.6 folded", eyes: "2.5 happy, 3 open" },
  },
  whims: [
    // Counts the letters.
    {
      seconds: 3,
      still: 0,
      parts: {
        face: "0.1, 0.3 x-15 y8 out, 1.9 x-15 y8, 2.15 out",
        mail: "0.35, 0.55 y-9 out, 0.75, 0.95 y-9 out, 1.15, 1.35 y-9 out, 1.55",
        bag: "0.35, 0.5 r-3, 0.75 r3, 0.95 r-3, 1.15 r3, 1.35 r-3, 1.6",
        all: "2.1, 2.22 q0.95 out, 2.4 y-9 out, 2.58 in, 2.68 q0.96 out, 2.85",
      },
      looks: { eyes: "2.15 happy, 2.8 open" },
    },
    // Stretches her wings.
    {
      seconds: 2.6,
      still: 0,
      parts: {
        all: "0.1, 0.6 q1.05 out, 1.3 q1.05, 1.42 r-4, 1.52 r4, 1.62 r-4, 1.72 r4, 1.85",
        "wing-left":
          "0.1, 0.6 r-24 out, 1.3 r-24, 1.45 r6, 1.6 r-24, 1.75 r6, 1.95",
        "wing-right":
          "0.1, 0.6 r24 out, 1.3 r24, 1.45 r-6, 1.6 r24, 1.75 r-6, 1.95",
        crest: "0.2, 0.6 r-8, 1.3 r-8, 1.45 r10, 1.6 r-10, 1.75 r8, 1.95",
      },
      looks: { wing: "0.1 spread, 1.95 folded", eyes: "0.3 shut, 2 open" },
    },
  ],
};
