import type { Hat, SkinOf } from "@/data/rewards";

import { mirror } from "../ink/move";
import { Looks, Part } from "../ink/parts";
import { hats } from "./hats";
import type { Moves } from "./moves";

const skins: Record<
  SkinOf<"gobul">,
  { back: string; shine: string; belly: string }
> = {
  river: { back: "#79bbe3", shine: "#a5d3ef", belly: "#dfebf1" },
  albino: { back: "#f6d3c4", shine: "#fdeee6", belly: "#fff8f2" },
  mandarin: { back: "#ee9a55", shine: "#f9cb9c", belly: "#fdf0e0" },
  melanic: { back: "#5b6c7b", shine: "#7f919f", belly: "#b9c5cd" },
};

// His face is one round shape. The lip crosses it from cheek to cheek and goes on
// outside as the whiskers, as in the logo; the mouth opens right below it.
const lip =
  "C48 183 53 182.6 58 182C82 179 98 166 128 166C158 166 174 179 198 182C203 182.6 208 183 213 181.5";
const top =
  "M43 181.5C41 175.5 40 169 40 162C40 127 78 109 128 109C178 109 216 127 216 162C216 169 215 175.5 213 181.5";
// It goes up behind the head, so that no gap is seen when the mouth opens.
const jaw =
  "M42.5 147.4C40.9 151.9 40 156.8 40 162C40 182 48 198 60 209C76 224 100 231 128 231C156 231 180 224 196 209C208 198 216 182 216 162C216 156.8 215.1 151.9 213.5 147.4";

/** The catfish of the logo: serious and calm. His whiskers are his hands. */
export function Gobul({
  hat,
  skin = "river",
}: {
  hat?: Hat;
  skin?: SkinOf<"gobul">;
}) {
  const { back, shine, belly } = skins[skin];
  return (
    <Part name="all" at={[128, 231]}>
      <Part name="jaw" at={[128, 186]}>
        <path fill={belly} d={jaw} />
        <Looks
          of="mouth"
          shut={
            <path
              d="M109 194C108 205 104 212 97 217M147 194C148 205 152 212 159 217"
              strokeWidth="7"
            />
          }
          smile={
            <>
              <path
                className="fill-deep"
                d="M142 150H186V180C178 192 158 191 144 166Z"
                strokeWidth="6"
              />
              <path
                d="M109 194C108 205 104 212 97 217M150 200C151 208 154 213 160 217"
                strokeWidth="7"
              />
            </>
          }
          open={
            <>
              <path
                className="fill-deep"
                d="M92 150H164V172C163 192 149 205 128 205C107 205 93 192 92 172Z"
              />
              <path
                className="fill-coral"
                stroke="none"
                d="M106 195C112 186 121 184 128 184C135 184 144 186 150 195C145 201 137 204 128 204C119 204 111 201 106 195Z"
              />
              <path
                d="M82 189C80 197 77 202 72 205M174 189C176 197 179 202 184 205"
                strokeWidth="7"
              />
            </>
          }
          oh={
            <>
              <path
                className="fill-deep"
                d="M108 150H148V170C148 181 140 188 128 188C116 188 108 181 108 170Z"
              />
              <path
                d="M99 198C98 206 95 211 90 214M157 198C158 206 161 211 166 214"
                strokeWidth="7"
              />
            </>
          }
        />
      </Part>

      <path
        stroke="none"
        fill={back}
        d={`${top}C208 183 203 182.6 198 182C174 179 158 166 128 166C98 166 82 179 58 182C53 182.6 48 183 43 181.5Z`}
      />
      {skin === "mandarin" && (
        <path
          stroke="none"
          fill="#5a4a48"
          d="M96 113C106 109 120 111 123 118C119 129 106 131 98 126ZM146 120C156 112 174 116 180 126C172 134 154 133 146 120ZM41 154C53 150 66 158 68 170C64 177 57 181 47 182C42 176 39 164 41 154Z"
        />
      )}
      <path
        stroke="none"
        fill={shine}
        d="M66 134C78 121 100 116 122 116C100 120 82 127 74 138C70 143 62 140 66 134Z"
      />
      <path d={top} />
      <Part name="face" at={[128, 146]}>
        <path d="M115 147h.01M141 147h.01" strokeWidth="7" />
        <Looks
          of="eyes"
          calm={
            <>
              <path d="M66 142H88M168 142H190" />
              <Part name="pupils" at={[128, 149]} gaze={4}>
                <path d="M77 149h.01M179 149h.01" strokeWidth="14" />
              </Part>
            </>
          }
          shut={<path d="M66 147H88M168 147H190" />}
          happy={
            <path d="M65 150C69 139 85 139 89 150M167 150C171 139 187 139 191 150" />
          }
          wink={
            <>
              <path d="M66 142H88M167 149C171 138 187 138 191 149" />
              <path d="M77 149h.01" strokeWidth="14" />
            </>
          }
          raised={
            <>
              <path d="M66 142H88M166 132C172 123 186 122 193 129" />
              <path d="M77 149h.01M180 149h.01" strokeWidth="14" />
            </>
          }
        />
      </Part>

      <Part name="hat" at={[128, 100]} loose={0.5}>
        {hat && hats[hat]}
      </Part>
      <g className="dark:stroke-ink">
        <Looks
          of="left"
          curl={
            <Part name="left" at={[43, 181.5]} loose={1}>
              <path d="M42 82C26 76 12 94 10 124C8 156 18 178 43 181.5" />
            </Part>
          }
          // Fishing: the whisker is the rod.
          rod={
            <Part name="rod" at={[43, 181.5]} loose={0.4}>
              <path d="M43 181.5C12 178 -9 154 -14 116" />
            </Part>
          }
        />
        <Part name="right" at={[213, 181.5]} loose={1}>
          <path d="M214 82C230 76 244 94 246 124C248 156 238 178 213 181.5" />
        </Part>
        <Part name="line" at={[-14, 116]} hangs="rod" loose={0.5} isHidden>
          <path d="M-14 116V196" strokeWidth="3" />
        </Part>
        <Part name="float" at={[-14, 196]} hangs="line" isHidden>
          <g className="stroke-deep">
            <path className="fill-white" d="M-27 206A13 13 0 0 0 -1 206Z" />
            <path className="fill-coral" d="M-27 206A13 13 0 0 1 -1 206Z" />
          </g>
        </Part>
      </g>
      <Part name="ripple" at={[-14, 224]} isHidden>
        <path
          className="stroke-teal"
          d="M-46 220Q-38 226 -30 220M2 220Q10 226 18 220"
          strokeWidth="6"
        />
      </Part>
      <path d={`M43 181.5${lip}`} />
    </Part>
  );
}

const nod = "0.1, 0.32 b20 out, 0.58 b-14, 0.84 b6, 1.1";
const cheer =
  "0, 0.24 b-26 out, 0.52 r12 b8 sy1.3 back, 0.86 r5 b-10 sy1.22, 1.2 r13 b14 sy1.3, 1.54 r5 b-10 sy1.22, 1.88 r13 b14 sy1.3, 2.3 r15 b8 sy1.22, 2.55 r15 b12, 2.9 b-8, 3.2";
const stretch = "0.2, 1 b-30, 1.9 b-36, 2.4 b10 out, 2.8";

// Short and sure movements.
export const gobul: Moves = {
  idle: {
    seconds: 4.4,
    still: 0,
    parts: {
      all: "0, 2.2 sx1.01 sy1.03",
      left: "0, 2.4 b-7",
      right: "0, 2.4 b7",
      hat: "0, 2.3 y-1",
    },
    looks: { eyes: "3 shut, 3.17 calm" },
  },
  // He lifts his hat with a whisker.
  hello: {
    seconds: 2.4,
    still: 0.9,
    parts: {
      all: "0, 0.17 q0.95 out, 0.42 q1.04 out, 0.68 y2 sy0.96 b3, 1.25 y2 sy0.96 b3, 1.5 q1.02, 1.72",
      left: "0, 0.15 b-18 out, 0.42 r12 b13 out, 0.68 r6 b10 sy1.26, 1.25 r6 b10 sy1.26, 1.45 r12 b13, 1.56 r12 b13, 1.9 b-10 out, 2.2",
      right: "0.1, 0.4 b8, 0.7 b16, 1.25 b16, 1.6 b-6, 1.9",
      hat: "0.42, 0.68 y-27 r-9 out, 1.25 y-27 r-9, 1.45 in, 1.54 y3 sy0.9 out, 1.72",
      face: "0.42, 0.7 x4 y4, 1.25 x4 y4, 1.5",
    },
    looks: { eyes: "0.6 shut, 1.35 calm" },
  },
  // One nod says it all.
  catch: {
    seconds: 2.4,
    still: 1,
    parts: {
      all: "0, 0.16 q1.05 out, 0.34 y4 q0.88 out, 0.6 q1.04, 0.8",
      face: "0, 0.16 y-3 out, 0.34 y6 out, 0.62",
      hat: "0.1, 0.24 y-8 out, 0.38 y4 in, 0.56 y-2, 0.7",
      left: nod,
      right: mirror(nod),
    },
    looks: {
      eyes: "0.14 shut, 0.46 wink, 2.1 calm",
      mouth: "0.5 smile, 2.1 shut",
    },
  },
  // The hat goes up in the air, and he with it.
  record: {
    seconds: 3.5,
    still: 1.1,
    parts: {
      all: "0, 0.24 q0.86 out, 0.5 y-16 q1.12 out, 0.74 q0.92 in, 0.92 q1.04, 1.1, 2.3 q1.02, 2.5 q1.05, 2.64 q0.88 out, 2.86 q1.03, 3.1",
      jaw: "0.36, 0.52 y9 out, 0.95 y5, 1.25 y9, 1.55 y5, 1.85 y9, 2.3 y6, 2.55",
      left: cheer,
      right: mirror(cheer),
      hat: "0, 0.24 y5 out, 0.7 y-66 r-26 out, 1.02 y-46 r-8 in, 1.4 y-74 r20 out, 1.76 y-46 r6 in, 2.1 y-66 r-8 out, 2.52 in, 2.62 y6 sy0.84 out, 2.86 y-3, 3.02",
      face: "0, 0.24 y5 out, 0.5 y-4 out, 2.4 y-4, 2.62 y5 out, 2.86",
    },
    looks: {
      eyes: "0.14 shut, 0.4 happy, 2.75 calm",
      mouth: "0.4 open, 2.5 shut",
    },
  },
  // He reels in, without hurry, and casts again.
  wait: {
    seconds: 5.2,
    loops: true,
    still: 0.3,
    parts: {
      all: "0.5, 0.75 b3, 1.1, 1.35 b3, 1.7, 1.95 b3, 2.3, 2.75 b6 q1.02, 3 b7, 3.22 b-5 q0.97 out, 3.7",
      rod: "0.5, 0.75 r9 b14 out, 1.1 r-2 b-7, 1.35 r9 b14 out, 1.7 r-2 b-7, 1.95 r9 b14 out, 2.3 r-2 b-7, 2.75 r13 b22 out, 3 r14 b25, 3.2 r-12 b-30 out, 3.5 r-3 b6, 3.8",
      line: "0 o1, 0.5 o1, 0.75 sy0.84, 1.1 sy0.84, 1.35 sy0.62, 1.7 sy0.62, 1.95 sy0.42, 2.3 sy0.42, 2.75 sy0.22, 3.05 sy0.22, 3.45 sy1.05 in, 3.6 sy1, 5.2 o1",
      float: "0 o1, 4.2 y2, 5.2 o1",
      ripple: "0 o1, 0.5 o1, 0.7 o0, 3.42 o0 s0.5, 3.6 s1.25 out, 4.1, 5.2 o1",
      pupils: "0 x-4 y3, 2.6 x-4 y1, 3.1 x-4 y-2, 3.4 x-4 y3, 5.2 x-4 y3",
      face: "0 x-5, 2.8 x-2, 3.1 x-7 out, 5.2 x-5",
      right: "0.5, 0.8 b8, 1.2, 1.5 b8, 1.8, 2.1 b8, 2.6 b-6, 3.3 b16 out, 3.8",
    },
    looks: { left: "0 rod", eyes: "4.3 shut, 4.47 calm" },
  },
  // He looks at the float, and it does not move. He looks at you.
  empty: {
    seconds: 6.4,
    loops: true,
    still: 0,
    parts: {
      all: "0, 1.6 sy1.025, 3.2, 4.9 sy1.035, 5.4 sy0.965 out, 6",
      rod: "0, 1.6 b-5, 3.2, 4.8 b-5, 6.4",
      line: "0 o1, 6.4 o1",
      float: "0 o1, 0.8 y2, 1.6, 2.4 y2, 3.2, 4 y2, 4.8, 5.6 y2, 6.4 o1",
      ripple: "0 o1, 1.6 s1.14, 3.2, 4.8 s1.14, 6.4 o1",
      pupils: "0 x-5 y4, 3 x-5 y4, 3.15, 4.7, 4.85 x-5 y4, 6.4 x-5 y4",
      face: "0 x-8 y1, 3 x-8 y1, 3.2 x2 out, 4.7 x2, 4.95 x-8 y1 out, 6.4 x-8 y1",
      right:
        "0.4, 0.55 b-16 out, 0.7 in, 0.85 b-16 out, 1 in, 1.15 b-16 out, 1.3 in, 4.9, 5.4 b18 out, 6.1",
      jaw: "4.9, 5.35 y4 out, 5.9",
    },
    looks: {
      left: "0 rod",
      eyes: "1.9 shut, 2.07 calm, 3.02 shut, 3.15 calm, 3.8 shut, 3.97 calm, 4.75 shut, 4.88 calm",
    },
  },
  // The hat slips and he puts it straight.
  error: {
    seconds: 5.6,
    loops: true,
    still: 0.9,
    parts: {
      all: "0, 0.14 q0.93 out, 0.3 q1.05 out, 0.5, 1.75, 1.92 q0.95 out, 2.15 q1.02, 2.35",
      hat: "0.08, 0.36 x-15 y8 r-17 in, 0.5 x-12 y5 r-10, 0.62 x-14 y7 r-15, 1.5 x-14 y7 r-15, 1.86 x4 y-3 r7 out, 2 y3 r-2 sy0.92, 2.2",
      left: "0.1, 0.34 b-22 out, 0.6 b8, 0.8, 1.2, 1.5 r14 b14 out, 1.86 r21 b16 out, 2.1 r16 b10, 2.6",
      right: "0.1, 0.34 r8 b26 out, 0.62 b10, 0.8 b14, 1.5 b14, 2",
      jaw: "0.16, 0.32 y4 out, 1.4 y3, 1.6",
      face: "0.1, 0.32 x-4 y-3 out, 1.4 x-4 y-3, 1.8 x2, 2.2",
    },
    looks: {
      eyes: "0.1 shut, 0.22 raised, 1.84 shut, 2.2 calm, 4 shut, 4.17 calm",
      mouth: "0.22 oh, 1.5 shut",
    },
  },
  whims: [
    // He sets the brim of the hat.
    {
      seconds: 3,
      still: 0,
      parts: {
        left: "0, 0.16 b-12 out, 0.45 r15 b12 out, 0.8 r11 b10, 1.05 r17 b12, 1.3 r11 b10, 1.55 r15 b12, 2 b-6 out, 2.4",
        hat: "0.45, 0.8 r-5, 1.05 r5, 1.3 r-4, 1.55",
        pupils: "0.2, 0.4 y-3 out, 1.6 y-3, 1.8",
        face: "0.2, 0.45 x-4 y-2 out, 1.6 x-4 y-2, 1.9",
        all: "0.2, 0.45 b-2, 1.6 b-2, 1.9",
      },
    },
    // He yawns.
    {
      seconds: 3.8,
      still: 0,
      parts: {
        all: "0.2, 1 q1.07, 1.9 q1.08, 2.35 q0.95 out, 2.7",
        jaw: "0.3, 0.95 y12, 1.95 y13, 2.2",
        left: stretch,
        right: mirror(stretch),
        hat: "0.3, 1 y-3 r-6, 1.9 y-3 r-6, 2.3 y2, 2.6",
        face: "0.3, 1 y-7, 1.9 y-8, 2.3 y2, 2.6",
      },
      looks: { eyes: "0.4 shut, 2.6 calm", mouth: "0.4 oh, 2.2 shut" },
    },
    // He twirls his whisker, as a gentleman does.
    {
      seconds: 2.8,
      still: 0,
      parts: {
        right:
          "0, 0.3 r-6 b-34 out, 0.6 r-2 b-22, 0.85 r-6 b-38, 1.1 r-2 b-24, 1.35 r-6 b-40, 1.55 b20 out, 1.8 b-10, 2.05 b5, 2.3",
        face: "0.1, 0.35 x6 out, 1.5 x6, 1.8",
        pupils: "0.1, 0.3 x4 out, 1.5 x4, 1.7",
        all: "0.1, 0.4 b2, 1.5 b2, 1.75",
      },
      looks: { eyes: "1.6 shut, 1.78 calm" },
    },
  ],
};
