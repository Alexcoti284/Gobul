import type { Hat, Skin } from "@/data/rewards";

import { hats } from "./hats";
import type { Moves } from "./move";
import { Looks, Part } from "./parts";

const skins: Record<Skin, { back: string; shine: string; belly: string }> = {
  river: { back: "#79bbe3", shine: "#a5d3ef", belly: "#dfebf1" },
  albino: { back: "#f6d3c4", shine: "#fdeee6", belly: "#fff8f2" },
  mandarin: { back: "#ee9a55", shine: "#f9cb9c", belly: "#fdf0e0" },
  melanic: { back: "#5b6c7b", shine: "#7f919f", belly: "#b9c5cd" },
};

// The lip goes from whisker to whisker, as in the logo, and the mouth opens
// right below it.
const lip = "C82 179 98 166 128 166C158 166 174 179 198 182";

/** The catfish of the logo: serious and calm. His whiskers are his hands. */
export function Gobul({ hat, skin }: { hat?: Hat; skin: Skin }) {
  const { back, shine, belly } = skins[skin];
  return (
    <Part name="all" at={[128, 231]}>
      <path
        stroke="none"
        fill={belly}
        d={`M58 182${lip}C204 188 206 196 204 202H52C50 196 52 188 58 182Z`}
      />
      <Part name="jaw">
        <path
          fill={belly}
          stroke="none"
          d="M57 186H199C204 190 206 196 204 202C190 222 162 231 128 231C94 231 66 222 52 202C50 196 52 190 57 186Z"
        />
        <path d="M52 202C66 222 94 231 128 231C162 231 190 222 204 202" />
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
        d="M44 158C44 127 80 109 128 109C176 109 212 127 212 158C212 168 206 178 198 182C174 179 158 166 128 166C98 166 82 179 58 182C50 178 44 168 44 158Z"
      />
      {skin === "mandarin" && (
        <path
          stroke="none"
          fill="#5a4a48"
          d="M96 113C106 109 120 111 123 118C119 129 106 131 98 126ZM146 120C156 112 174 116 180 126C172 134 154 133 146 120ZM47 156C56 152 67 160 69 171C65 176 61 179 56 180C49 176 45 166 47 156Z"
        />
      )}
      <path
        stroke="none"
        fill={shine}
        d="M66 134C78 121 100 116 122 116C100 120 82 127 74 138C70 143 62 140 66 134Z"
      />
      <path d="M44 158C44 127 80 109 128 109C176 109 212 127 212 158" />
      <path d="M115 147h.01M141 147h.01" strokeWidth="7" />
      <Looks
        of="eyes"
        calm={
          <>
            <path d="M66 142H88M168 142H190" />
            <Part name="pupils">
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

      <Part name="hat" at={[128, 98]}>
        {hat && hats[hat]}
      </Part>
      <g className="dark:stroke-ink">
        <Looks
          of="left"
          curl={
            <Part name="left" at={[58, 182]}>
              <path d="M42 82C26 76 13 94 11 124C8 160 26 186 58 182" />
            </Part>
          }
          // Fishing: the whisker is the rod.
          rod={
            <Part name="rod" at={[58, 182]}>
              <path d="M58 182C20 184 -8 158 -14 116" />
            </Part>
          }
        />
        <Part name="right" at={[198, 182]}>
          <path d="M214 82C230 76 243 94 245 124C248 160 230 186 198 182" />
        </Part>
        {/* What hangs from its tip. */}
        <Part name="tip">
          <Part name="line" at={[-14, 116]} isHidden>
            <path d="M-14 116V196" strokeWidth="3" />
          </Part>
          <Part name="float" at={[-14, 206]} isHidden>
            <g className="stroke-deep">
              <path className="fill-white" d="M-27 206A13 13 0 0 0 -1 206Z" />
              <path className="fill-coral" d="M-27 206A13 13 0 0 1 -1 206Z" />
            </g>
          </Part>
        </Part>
      </g>
      <Part name="ripple" at={[-14, 224]} isHidden>
        <path
          className="stroke-teal"
          d="M-46 220Q-38 226 -30 220M2 220Q10 226 18 220"
          strokeWidth="6"
        />
      </Part>
      <path d={`M58 182${lip}`} />
    </Part>
  );
}

// Short and sure movements.
export const gobul: Moves = {
  idle: {
    seconds: 4.4,
    still: 0,
    parts: {
      all: "0, 2.2 sy1.02",
      left: "0, 2.3 r-2.5",
      right: "0, 2.3 r2.5",
    },
    looks: { eyes: "3 shut, 3.18 calm" },
  },
  hello: {
    seconds: 2,
    still: 0.8,
    parts: {
      all: "0.35, 0.6 y4 sy0.98 out, 1.1 y4 sy0.98, 1.4",
      right: "0, 0.35 r-20 out, 0.6 r-23 y5 out, 1.1 r-23 y5, 1.4 r-20, 1.9",
      hat: "0.35, 0.6 y5 r7 out, 1.1 y5 r7, 1.4",
    },
    looks: { eyes: "0.5 shut, 1.2 calm" },
  },
  catch: {
    seconds: 2.4,
    still: 1,
    parts: {
      all: "0.1, 0.35 y7 sy0.95 out, 0.65",
      hat: "0.1, 0.38 y4 out, 0.65",
      left: "0.1, 0.4 r-4, 0.7",
      right: "0.1, 0.4 r4, 0.7",
    },
    looks: {
      eyes: "0.15 shut, 0.55 wink, 2.2 calm",
      mouth: "0.6 smile, 2.2 shut",
    },
  },
  record: {
    seconds: 3.4,
    still: 1.4,
    parts: {
      all: "0.1, 0.35 sy0.96 out, 0.7 sy1.03 out, 2.5 sy1.03, 2.8 sy0.98, 3",
      jaw: "0.5, 0.7 y7 out, 2.4 y7, 2.6",
      left: "0, 0.35 r20 out, 0.7 r19 sy1.3 back, 2.5 r19 sy1.3, 2.8 r20, 3.2",
      right:
        "0, 0.35 r-20 out, 0.7 r-19 sy1.3 back, 2.5 r-19 sy1.3, 2.8 r-20, 3.2",
      hat: "0.35, 0.7 y-39 back, 1.1 y-39 r-5, 1.6 y-39 r4, 2.1 y-39 r-3, 2.5 y-39, 2.8 y3, 2.95",
    },
    looks: { eyes: "0.4 happy, 2.8 calm", mouth: "0.55 open, 2.55 shut" },
  },
  // He reels in, without hurry, and casts again.
  wait: {
    seconds: 5,
    loops: true,
    still: 0.4,
    parts: {
      rod: "0.6, 0.8 r6 out, 1.1 r-2, 1.4 r6 out, 1.7 r-2, 2 r6 out, 2.3 r-2, 2.6 r6 out, 3 r14, 3.3 r-10 out, 3.6 r3, 3.9",
      tip: "0.6, 0.8 x7 y-7 out, 1.1 x-2 y3, 1.4 x7 y-7 out, 1.7 x-2 y3, 2 x7 y-7 out, 2.3 x-2 y3, 2.6 x7 y-7 out, 3 x18 y-16, 3.3 x-10 y14 out, 3.6 x4 y-4, 3.9",
      line: "0 o1, 0.6 o1, 0.9 sy0.85, 1.2 sy0.85, 1.5 sy0.65, 1.8 sy0.65, 2.1 sy0.45, 2.4 sy0.45, 2.7 sy0.25, 3 sy0.25, 3.5 sy1.04 in, 3.7 sy1 o1, 5 o1",
      float:
        "0 o1, 0.6 o1, 0.9 y-12, 1.2 y-12, 1.5 y-28, 1.8 y-28, 2.1 y-44, 2.4 y-44, 2.7 y-60, 3 y-60, 3.5 y6 in, 3.7 y-2, 4.3 y2, 5 o1",
      ripple: "0 o1, 0.6 o1, 0.8 o0, 3.5 o0 s0.6, 3.7 o1 s1.15 out, 4.2, 5 o1",
      pupils: "0 x-3 y2, 2.8 x-3, 3.3 x-3 y2, 5 x-3 y2",
    },
    looks: { left: "0 rod", eyes: "4.2 shut, 4.4 calm" },
  },
  // He looks at the float, and it does not move.
  empty: {
    seconds: 6,
    loops: true,
    still: 0,
    parts: {
      all: "0, 3 sy1.015",
      rod: "0, 3 r-2",
      tip: "0, 3 x-2 y2",
      line: "0 o1, 6 o1",
      float: "0 o1, 1.5 y3 o1, 3 o1, 4.5 y3 o1, 6 o1",
      ripple: "0 o1, 1.5 s1.12 o1, 3 o1, 4.5 s1.12 o1, 6 o1",
      pupils: "0 x-4 y3, 3.4 x-4 y3, 3.6, 4.6, 4.8 x-4 y3, 6 x-4 y3",
    },
    looks: { left: "0 rod", eyes: "1.9 shut, 2.15 calm, 3.45 shut, 3.6 calm" },
  },
  // The hat slips and he puts it straight.
  error: {
    seconds: 6,
    loops: true,
    still: 0.9,
    parts: {
      hat: "0.1, 0.35 x-14 y7 r-15 in, 0.5 x-12 y5 r-11, 1.5 x-13 y6 r-13, 1.9 x3 r4 out, 2.1",
      right: "0.15, 0.45 r38 in, 0.6 r32, 1.5 r32, 2.1",
      left: "1.2, 1.5 r17 out, 1.9 r25 out, 2.2 r20, 2.7",
      jaw: "0.2, 0.35 y3, 1.4 y3, 1.6",
    },
    looks: {
      eyes: "0.25 raised, 1.9 shut, 2.15 calm, 4.4 shut, 4.6 calm",
      mouth: "0.25 oh, 1.5 shut",
    },
  },
  whims: [
    // He sets the brim of the hat.
    {
      seconds: 3,
      still: 0,
      parts: {
        left: "0, 0.4 r20 out, 0.8 r16, 1.05 r22, 1.3 r16, 1.55 r20, 2, 3",
        hat: "0.45, 0.8 r-4, 1.05 r4, 1.3 r-3, 1.55",
        pupils: "0.2, 0.4 y-2, 1.6 y-2, 1.8",
      },
    },
    // He yawns.
    {
      seconds: 3.6,
      still: 0,
      parts: {
        all: "0.2, 0.9 sy1.05, 2 sy1.05, 2.5",
        jaw: "0.3, 0.9 y10, 2 y10, 2.3",
        left: "0.2, 0.9 r-14, 2 r-16, 2.6",
        right: "0.2, 0.9 r14, 2 r16, 2.6",
        hat: "0.3, 0.9 y-2 r-3, 2 y-2 r-3, 2.4",
      },
      looks: { eyes: "0.5 shut, 2.7 calm", mouth: "0.4 oh, 2.2 shut" },
    },
  ],
};
