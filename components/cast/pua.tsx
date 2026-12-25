import type { Moves } from "./move";
import { Looks, Part } from "./parts";

const violet = "#8a81bb";
const dark = "#675d9b";

function Spines({
  side,
  ...drawings
}: Record<"side" | "rest" | "up" | "down", string>) {
  return (
    <Part name={side} at={[128, 150]}>
      <Looks
        of="spines"
        rest={<path fill={dark} d={drawings.rest} />}
        up={<path fill={dark} d={drawings.up} />}
        down={<path fill={dark} d={drawings.down} />}
      />
    </Part>
  );
}

/** The sea urchin with a fringe: everything is a drama, and he is moved in
 *  secret. */
export function Pua() {
  return (
    <>
      <Part name="all" at={[128, 212]}>
        <Part name="roll" at={[128, 150]}>
          <Spines
            side="left"
            rest="M100 191Q76 203 61 215Q67 192 83 171ZM84 175Q48 177 27 187Q44 164 78 149ZM78 153Q44 139 26 142Q47 126 84 127ZM82 131Q57 104 46 99Q66 93 98 110ZM95 113Q85 77 82 67Q97 71 119 101Z"
            up="M100 191Q74 205 61 201Q65 194 83 171ZM84 175Q43 178 23 169Q40 165 78 149ZM78 153Q39 138 22 119Q42 125 84 127ZM82 131Q53 101 43 75Q62 90 98 110ZM95 113Q83 73 80 46Q95 67 119 101Z"
            down="M112 94C82 96 62 118 55 148C50 170 42 190 28 205C42 206 52 203 61 196C59 208 56 216 49 226C62 222 73 214 80 203C81 212 83 218 87 225C96 218 102 208 104 196ZM76 138C68 154 63 174 61 196M88 160C83 174 80 188 80 203"
          />
          <Spines
            side="right"
            rest="M173 171Q189 192 195 215Q180 203 156 191ZM178 149Q212 164 229 187Q208 177 172 175ZM172 127Q209 126 230 142Q212 139 178 153ZM158 110Q190 93 210 99Q199 104 174 131ZM137 101Q159 71 174 67Q171 77 161 113Z"
            up="M173 171Q191 194 195 201Q182 205 156 191ZM178 149Q216 165 233 169Q213 178 172 175ZM172 127Q214 125 234 119Q217 138 178 153ZM158 110Q194 90 213 75Q203 101 174 131ZM137 101Q161 67 176 46Q173 73 161 113Z"
            down="M144 94C174 96 194 118 201 148C206 170 214 190 228 205C214 206 204 203 195 196C197 208 200 216 207 226C194 222 183 214 176 203C175 212 173 218 169 225C160 218 154 208 152 196ZM180 138C188 154 193 174 195 196M168 160C173 174 176 188 176 203"
          />
          <Part name="top" at={[128, 106]}>
            <Looks
              of="spines"
              rest={
                <path fill={dark} d="M115 106Q121 66 128 54Q135 66 141 106Z" />
              }
              up={
                <path fill={dark} d="M115 106Q121 61 128 37Q135 61 141 106Z" />
              }
              down={
                <path
                  fill={dark}
                  d="M114 106Q118 78 123 62Q126 54 134 58Q156 68 170 86Q152 80 139 82Q141 94 142 106Z"
                />
              }
            />
          </Part>
          <circle cx="128" cy="150" r="58" fill={violet} />

          {/* The other eye, which hardly anybody has seen. */}
          <ellipse
            className="fill-deep"
            stroke="none"
            cx="108"
            cy="153"
            rx="10"
            ry="13"
          />
          <path className="stroke-white" d="M111 148h.01" strokeWidth="9" />
          <Looks
            of="eye"
            flat={
              <>
                <ellipse
                  className="fill-deep"
                  stroke="none"
                  cx="158"
                  cy="158"
                  rx="9"
                  ry="11"
                />
                <path
                  className="stroke-white"
                  d="M161 159h.01"
                  strokeWidth="6"
                />
                <path fill={violet} stroke="none" d="M144 143H174V154H144Z" />
                <path d="M144 154C152 150 164 150 173 154L181 150" />
              </>
            }
            shut={<path d="M144 156C151 162 165 162 173 156L181 159" />}
            shiny={
              <>
                <ellipse
                  className="fill-deep"
                  stroke="none"
                  cx="158"
                  cy="154"
                  rx="11"
                  ry="14"
                />
                <path
                  className="stroke-white"
                  d="M162 148h.01"
                  strokeWidth="9"
                />
                <path
                  className="stroke-white"
                  d="M154 160h.01"
                  strokeWidth="5"
                />
                <path d="M143 143C150 136 164 135 172 142L180 137" />
              </>
            }
          />
          <Looks
            of="mouth"
            sad={<path d="M132 188Q141 181 150 188" />}
            smile={<path d="M130 182Q140 192 152 181" />}
            shaky={<path d="M130 192Q134 182 140 188Q146 194 152 184" />}
            puff={
              <path className="fill-deep" d="M141 185h.01" strokeWidth="14" />
            }
          />
          <Part name="blush" isHidden>
            <ellipse
              cx="167"
              cy="173"
              rx="10"
              ry="6"
              fill="#f2937f"
              stroke="none"
            />
          </Part>
          <Part name="tear" at={[169, 172]} isHidden>
            <path
              fill="#8fd0ea"
              d="M170 172C178 184 176 192 169 192C162 192 160 184 170 172Z"
              strokeWidth="5"
            />
          </Part>
          <Part name="fringe" at={[178, 108]}>
            <path
              fill={dark}
              d="M188 112C160 78 104 80 80 112C66 132 64 160 70 188C80 170 90 160 104 154C100 164 100 172 102 180C116 156 148 132 188 124Z"
            />
            <path
              className="stroke-teal"
              d="M172 106C142 92 110 100 94 124C88 134 84 146 82 158"
              strokeWidth="9"
            />
          </Part>
          <Part name="hand" at={[100, 208]}>
            <ellipse cx="100" cy="208" rx="12" ry="9" fill={violet} />
          </Part>
          <ellipse cx="156" cy="208" rx="12" ry="9" fill={violet} />
        </Part>
      </Part>
      <Part name="sigh" at={[190, 210]} isHidden>
        <path
          className="fill-white"
          d="M196 196C206 190 216 194 214 202C224 200 230 210 222 216H200C190 214 188 202 196 196Z"
          strokeWidth="6"
        />
      </Part>
    </>
  );
}

// Slow and heavy, except when something reaches him.
export const pua: Moves = {
  idle: {
    seconds: 5.6,
    still: 0,
    parts: {
      all: "0.3, 1.2 sy1.05, 1.5 sy1.05, 2.4 sy0.94 sx1.02, 3 sy0.94 sx1.02, 4.2",
      left: "0.3, 1.2 r5, 1.5 r5, 2.4 r-9, 3 r-9, 4.2",
      right: "0.3, 1.2 r-5, 1.5 r-5, 2.4 r9, 3 r9, 4.2",
      top: "0.3, 1.2 sy1.1, 1.5 sy1.1, 2.4 sy0.8, 3 sy0.8, 4.2",
      sigh: "1.6 x-22 s0.3 o0, 1.7 x-20 s0.4 o1, 2.4 s1 o1 out, 3.2 x8 y-6 o1, 3.9 x16 y-14 s0.9 o0",
    },
    looks: { eye: "1.5 shut, 2.9 flat" },
  },
  // For a second there are two eyes.
  hello: {
    seconds: 2.8,
    still: 0.9,
    parts: {
      fringe: "0.2, 0.55 r24 y-4 out, 1.5 r22 y-4, 1.72 r-5 in, 1.9",
      hand: "0.25, 0.55 x-10 y-26 out, 0.8 x-6 y-21, 1.05 x-10 y-26, 1.3 x-6 y-21, 1.65",
      all: "0.2, 0.5 sy1.03 out, 1.5 sy1.03, 1.75 sy0.97, 2",
    },
    looks: { eye: "0.45 shiny, 1.62 flat" },
  },
  // One spine, only one.
  catch: {
    seconds: 2.8,
    still: 0.9,
    parts: {
      top: "0.3, 0.5 sy1.5 back, 1.7 sy1.5, 1.95",
      blush: "0.8 o0, 1.1 o1, 1.7 o1, 2.1 o0",
    },
    looks: { eye: "0.45 shiny, 1.75 flat", mouth: "0.9 smile, 1.75 sad" },
  },
  // Spines on end, and a smile behind the hand. Nobody saw it.
  record: {
    seconds: 4,
    still: 1.8,
    parts: {
      all: "0, 0.12 sy0.95, 0.35 y-12 sy1.06 out, 0.55 in, 0.65 sy0.96, 0.8, 1.1, 1.4 r-7 out, 2.9 r-7, 3.1 out",
      left: "0.12, 0.35 s1.1 back, 0.5 s1.02, 0.6 r2, 0.7 r-2, 0.8 r2, 0.9 r-2, 1 r2, 1.1 r-2, 1.2, 2.95, 3.1 s0.92 out, 3.3",
      right:
        "0.12, 0.35 s1.1 back, 0.5 s1.02, 0.6 r-2, 0.7 r2, 0.8 r-2, 0.9 r2, 1 r-2, 1.1 r2, 1.2, 2.95, 3.1 s0.92 out, 3.3",
      top: "0.12, 0.35 s1.2 back, 0.55, 2.95, 3.1 sy0.8 out, 3.3",
      fringe: "0.1, 0.35 r8 y-3 out, 0.6, 1.1, 1.4 r-6 out, 2.9 r-6, 3.1",
      hand: "1.1, 1.4 x18 y-13 out, 2.9 x18 y-13, 3.1 out",
      blush: "0.9 o0, 1.4 o1, 3.1 o1, 3.7 o0",
    },
    looks: {
      spines: "0.12 up, 2.95 rest",
      eye: "0.12 shiny, 1.5 shut, 2.95 flat",
      mouth: "0.7 smile, 2.95 sad",
    },
  },
  // Turns, and turns, looking at nothing.
  wait: {
    seconds: 7,
    loops: true,
    still: 0,
    parts: { roll: "0, 7 r360 linear" },
    looks: { eye: "3 shut, 3.2 flat, 5.6 shut, 5.8 flat" },
  },
  // What for? He lets himself fall.
  empty: {
    seconds: 8,
    loops: true,
    still: 4,
    parts: {
      roll: "0.4, 0.8 r5, 1.4 r-84 y-8 in, 1.6 r-74 y-8, 1.8 r-80 y-8, 6.3 r-80 y-8, 7.2",
      left: "0.9, 1.4 s0.82 in, 6.4 s0.82, 7",
      sigh: "2.5 x-34 y-60 s0.3 o0, 2.6 x-32 y-60 s0.4 o1, 3.3 x-8 y-62 o1 out, 4.2 x2 y-70 o1, 5 x10 y-80 s0.9 o0",
      right: "1.4, 1.55 r5, 1.8, 2.4, 3.2 r6, 4.4",
    },
    looks: { eye: "2.4 shut, 4.2 flat, 6.2 shut, 7 flat" },
  },
  // It all goes flat.
  error: {
    seconds: 6.6,
    loops: true,
    still: 1.6,
    parts: {
      all: "0.1, 0.25 y-5 sy1.05 out, 0.55 sx1.12 sy0.72 in, 0.75 sx1.04 sy0.86, 0.95 sx1.07 sy0.8, 4.6 sx1.07 sy0.8, 5.4",
      roll: "0.25, 0.6 r-7, 4.6 r-7, 5.4",
      tear: "1 s0.3 o0, 1.1 s0.4 o1, 1.5 o1, 2 y26 o1 in, 2.05 y28 o0, 2.5 y0 s0.3 o0, 2.6 s0.4 o1, 3 o1, 3.5 y26 o1 in, 3.55 y28 o0",
    },
    looks: {
      spines: "0.4 down, 4.8 rest",
      eye: "0.3 shut, 4.7 flat",
      mouth: "0.3 shaky, 4.7 sad",
    },
  },
  whims: [
    // Blows at his fringe, and it falls again.
    {
      seconds: 3,
      still: 0,
      parts: {
        fringe:
          "0.5, 0.65 r15 y-3 out, 0.95 r-3 in, 1.1, 1.5, 1.65 r17 y-3 out, 2 r-3 in, 2.2",
        all: "0.2, 0.45 sy1.03, 0.65 sy0.98 out, 1, 1.2, 1.45 sy1.03, 1.65 sy0.98 out, 2",
      },
      looks: {
        mouth: "0.48 puff, 0.8 sad, 1.48 puff, 1.85 sad",
        eye: "2.2 shut, 2.6 flat",
      },
    },
    // Remembers something nice.
    {
      seconds: 3.6,
      still: 0,
      parts: {
        blush: "0.5 o0, 0.9 o1, 2.1 o1, 2.5 o0",
        left: "0.5, 0.9 r6 out, 2.1 r6, 2.3 r-3, 2.6",
        right: "0.5, 0.9 r-6 out, 2.1 r-6, 2.3 r3, 2.6",
        top: "0.5, 0.9 sy1.15 out, 2.1 sy1.15, 2.3 sy0.9, 2.6",
      },
      looks: { eye: "0.5 shiny, 2.1 flat", mouth: "0.7 smile, 2.1 sad" },
    },
  ],
};
