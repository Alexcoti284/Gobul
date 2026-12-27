import type { Hat, SkinOf } from "@/data/rewards";

import { beat } from "../ink/move";
import { Looks, Oval, Part, Shape } from "../ink/parts";
import { sides, through } from "../ink/path";
import { HatOn } from "./hats";
import type { Moves } from "./moves";

const skins: Record<
  SkinOf<"rumbo">,
  { skin: string; belly: string; fins: string; cheek: string }
> = {
  rumbo: {
    skin: "#eebc56",
    belly: "#f8dd9e",
    fins: "#e67a5e",
    cheek: "#f0a18b",
  },
  coralred: {
    skin: "#e67a5e",
    belly: "#f8c9b6",
    fins: "#eebc56",
    cheek: "#f8c9b6",
  },
  posidonia: {
    skin: "#8fae63",
    belly: "#d8e5b4",
    fins: "#36abae",
    cheek: "#d8e5b4",
  },
};

type Spine = Parameters<typeof sides>[0];

const chest: Spine = [
  [152, 96, 42],
  [142, 122, 54],
  [137, 148, 66],
  [148, 177, 50],
  [165, 201, 37],
];

// His tail is the hand that holds the conch: from the hips to the tip, and how
// thick it is.
const tails: Record<string, Spine> = {
  rest: [
    [174, 223, 29],
    [160, 244, 23],
    [138, 252, 20],
    [111, 253, 19],
    [84, 248, 17],
    [60, 236, 16],
    [44, 213, 14],
    [48, 187, 10],
  ],
  tap: [
    [174, 223, 29],
    [160, 244, 23],
    [138, 252, 20],
    [110, 253, 19],
    [80, 250, 17],
    [51, 239, 16],
    [31, 215, 14],
    [26, 184, 10],
  ],
  play: [
    [157, 226, 25],
    [127, 239, 24],
    [90, 230, 22],
    [60, 202, 18],
    [42, 164, 17],
    [32, 122, 16],
    [20, 82, 13],
    [5, 54, 10],
  ],
  // To his ear, on the other side.
  listen: [
    [178, 222, 29],
    [190, 238, 23],
    [208, 240, 20],
    [225, 228, 18],
    [236, 207, 17],
    [241, 180, 15],
    [244, 146, 13],
    [241, 110, 10],
  ],
  drip: [
    [167, 222, 28],
    [150, 238, 25],
    [126, 239, 23],
    [104, 229, 21],
    [86, 215, 19],
    [72, 199, 17],
    [60, 186, 14],
    [48, 178, 10],
  ],
};

function drawBody(tail: Spine) {
  const spine = [...chest, ...tail];
  const [back, front] = sides(spine);
  const [[x, y], [fromX, fromY]] = [spine.at(-1)!, spine.at(-2)!];
  const tip: [number, number] = [x + (x - fromX) / 5, y + (y - fromY) / 5];
  const inside = (i: number, share: number): [number, number] => [
    front[i][0] + (back[i][0] - front[i][0]) * share,
    front[i][1] + (back[i][1] - front[i][1]) * share,
  ];
  return {
    body: through([...front, tip, ...back.toReversed()], true),
    belly: through(
      [
        ...front.slice(0, 7),
        ...[0.12, 0.3, 0.38, 0.4, 0.36, 0.2]
          .map((share, i) => inside(i, share))
          .toReversed(),
      ],
      true,
    ),
    rings: [1, 2, 3, 4]
      .map((i) => {
        const [endX, endY] = inside(i, 0.44);
        const [midX, midY] = inside(i, 0.24);
        return `M${front[i].join(" ")}Q${midX} ${midY - 9} ${endX} ${endY}`;
      })
      .join(""),
  };
}

const drawn = Object.entries(tails).map(
  ([name, tail]) => [name, drawBody(tail)] as const,
);
const keysOf = (part: "body" | "belly" | "rings") =>
  Object.fromEntries(drawn.map(([name, lines]) => [name, lines[part]]));
const [body, belly, rings] = [keysOf("body"), keysOf("belly"), keysOf("rings")];

const note = (
  <g className="dark:stroke-ink">
    <path d="M0 0V-28L18 -33V-6" strokeWidth="6" />
    <path d="M-7 1H-3M11 -5H15" strokeWidth="10" />
  </g>
);

/** The seahorse with a conch: he plays it for every arrival and every catch. */
export function Rumbo({
  hat,
  skin: name = "rumbo",
}: {
  hat?: Hat;
  skin?: SkinOf<"rumbo">;
}) {
  const { skin, belly: front, fins, cheek } = skins[name];
  return (
    <>
      <Part name="all" at={[150, 250]}>
        <Part name="back-fin" at={[166, 134]} loose={0.6}>
          <path
            fill={fins}
            d="M166 116C202 106 220 136 206 168C190 168 174 160 162 146Z"
          />
          <path d="M182 126L204 128M176 144L206 150" strokeWidth="6" />
        </Part>
        <Part name="conch" at={[103, 146]}>
          <g transform="translate(103 146) rotate(18) scale(.87)">
            <path
              className="fill-white"
              d="M0 0C8 3 11 8 11 14C20 16 24 22 23 30C36 31 46 40 47 54C48 76 32 96 6 104C-18 96 -34 74 -33 50C-32 39 -28 33 -22 30C-23 22 -19 16 -10 14C-10 8 -8 3 0 0Z"
            />
            <path
              fill="#f3cd85"
              stroke="none"
              d="M-30 50C-29 40 -26 36 -20 33C-8 37 -4 38 6 37C-14 44 -18 70 -8 94C-22 86 -30 70 -30 50Z"
            />
            <path
              fill="#f2937f"
              d="M14 44C26 36 46 38 47 54C48 76 32 96 6 104C-2 84 -2 58 14 44Z"
            />
            <path
              d="M-10 14C-3 18 4 18 11 14M-22 30C-8 37 8 37 23 30"
              strokeWidth="6"
            />
          </g>
        </Part>

        <Shape of="tail" keys={body} fill={skin} />
        <Shape of="tail" keys={belly} fill={front} stroke="none" />
        <Shape of="tail" keys={rings} strokeWidth="6" />
        <Shape of="tail" keys={body} />

        <Part name="head" at={[152, 102]} loose={0.25}>
          <path
            fill={skin}
            d="M120 27L119 10Q132 8 139 19L148 1Q162 4 165 21L181 12Q190 24 183 40C187 46 188 54 188 62C190 90 174 108 148 110C134 112 120 108 110 98L64 98C54 104 42 96 44 80C46 64 62 62 68 70L102 62C101 47 108 35 120 27Z"
          />
          <Looks
            of="mouth"
            smirk={
              <path
                d="M52 88C66 93 85 93 96 88C102 85 105 81 105 75"
                strokeWidth="7"
              />
            }
            blow={
              <Oval at={[108, 84]} r={12} ry={10} fill={cheek} stroke="none" />
            }
            worried={
              <path
                d="M54 90C64 86 74 94 85 90C93 87 98 87 103 83"
                strokeWidth="7"
              />
            }
          />
          <Looks
            of="eyes"
            open={
              <>
                <g className="fill-deep" stroke="none">
                  <Oval at={[148, 63]} r={9.5} ry={12.5} />
                  <Oval at={[119, 62]} r={8} ry={11.5} />
                </g>
                <Part name="shine" at={[132, 60]} gaze={4}>
                  <path
                    className="stroke-white"
                    d="M144 58h.01M116 57h.01"
                    strokeWidth="7.5"
                  />
                </Part>
              </>
            }
            shut={<path d="M138 64Q148 71 158 64M111 63Q119 69 127 63" />}
            glad={
              <path d="M137 67C141 54 155 54 159 67M110 66C113 54 124 54 128 66" />
            }
          />
          <Part name="brows" at={[136, 40]}>
            <path
              d="M135 38C142 30 156 32 162 40M111 45C116 42 121 42 126 44"
              strokeWidth="7"
            />
          </Part>
          <HatOn hat={hat} at={[150, 34]} size={0.72} tilt={6} />
        </Part>
        <Part name="fin" at={[148, 134]} loose={0.6}>
          <g transform="translate(144 132)">
            <path
              fill={fins}
              d="M6 -8C-14 -18 -38 -10 -48 12C-28 22 -4 20 8 6Z"
            />
            <path d="M-34 6L-18 4" strokeWidth="6" />
          </g>
        </Part>
      </Part>

      {[
        [40, 60],
        [66, 26],
        [204, 40],
      ].map(([x, y], i) => (
        <Part key={x} name={`note-${i + 1}`} at={[x, y]} isHidden>
          <g transform={`translate(${x} ${y}) scale(${i === 1 ? 0.85 : 1})`}>
            {note}
          </g>
        </Part>
      ))}
      {[
        [34, 226],
        [50, 226],
      ].map(([x, y], i) => (
        <Part key={x} name={`drop-${i + 1}`} at={[x, y]} isHidden>
          <path
            transform={`translate(${x} ${y}) scale(${i ? 0.8 : 1})`}
            fill="#8fd0ea"
            d="M0 -12C8 -2 10 4 6 9C2 13 -4 12 -7 8C-9 3 -6 -3 0 -12Z"
            strokeWidth="5"
          />
        </Part>
      ))}
    </>
  );
}

const flutter = (seconds: number) => beat(seconds, 0.12, "b-10", "b10");

// The conch in his mouth.
const lips = "x-42 y-107 r100 s1.08";

const rise = (at: number, x: number) =>
  `${at} s0.4 o0, ${at + 0.12} s1 o1 back, ${at + 0.5} x${x} y-26 r8 o1, ${at + 0.9} x${x * 2} y-54 r-8 o1, ${at + 1.1} x${x * 2.4} y-64 o0`;

const falls = (at: number) =>
  `${at} s0.4 o0, ${at + 0.08} s1 o1, ${at + 0.42} y26 o1 in, ${at + 0.46} y27 sx1.5 sy0.3 o0`;

// He has rhythm: four beats in 2.4 seconds, whatever he does.
export const rumbo: Moves = {
  idle: {
    seconds: 2.4,
    still: 0,
    parts: {
      all: "0, 0.3 y1 q0.965 b-3, 0.6 b-5, 0.9 y1 q0.965 b-2, 1.2, 1.5 y1 q0.965 b3, 1.8 b5, 2.1 y1 q0.965 b2, 2.4",
      head: "0, 0.35 r5, 0.6 r-3, 0.95 r5, 1.2 r-2, 1.55 r5, 1.8 r-3, 2.15 r5, 2.4",
      conch: "0, 0.35 y2 r-3, 0.6, 1.55 y2 r-3, 1.8",
      fin: "0, 0.3 r-10, 0.6 r6, 0.9 r-10, 1.2 r6, 1.5 r-10, 1.8 r6, 2.1 r-10, 2.4",
      "back-fin": flutter(2.4),
    },
    looks: {
      tail: "0.2 tap 0.2, 0.55 rest 0.2, 1.4 tap 0.2, 1.75 rest 0.2",
      eyes: "2 shut, 2.16 open",
    },
  },
  // A few notes for who arrives.
  hello: {
    seconds: 2.8,
    still: 0.9,
    parts: {
      all: "0, 0.18 y2 q0.94 b5 out, 0.5 x24 q1.03 b4 back, 0.75 x24 q0.98 b2, 0.95 x24 q1.03 b6, 1.2 x24 q0.98 b2, 1.4 x24 q1.03 b6, 1.6 x24 q0.98, 1.95 q0.96 out, 2.2",
      head: "0, 0.18 r-6 out, 0.5 r24 back, 1.6 r24, 1.9 r-4 out, 2.2",
      conch: `0, 0.18 y5, 0.46 ${lips} back, 1.6 ${lips}, 1.88 back, 2.02 y3, 2.2`,
      fin: "0.1, 0.45 r34 out, 0.95 r24, 1.4 r38, 1.7 r20, 2 r-6, 2.2",
      brows: "0.2, 0.45 y-4 out, 1.6 y-4, 1.9",
      "back-fin": flutter(2.8),
      "note-2": rise(0.6, -8),
      "note-3": rise(0.95, 10),
    },
    looks: {
      tail: "0.18 play 0.28, 1.6 rest 0.28",
      eyes: "0.1 shut, 0.3 glad, 1.75 open",
      mouth: "0.4 blow, 1.65 smirk",
    },
  },
  // Two hops, on the beat.
  catch: {
    seconds: 2.4,
    still: 0.36,
    parts: {
      all: "0, 0.14 q0.88 out, 0.36 y-24 q1.08 b-6 out, 0.58 in, 0.68 q0.88 out, 0.9 y-24 q1.08 b6 out, 1.12 in, 1.22 q0.9 out, 1.42 q1.03, 1.6",
      head: "0, 0.14 r6 out, 0.36 r-10 out, 0.66 r8, 0.9 r-10 out, 1.2 r8, 1.45 r-3, 1.65",
      fin: "0.1, 0.3 r62 out, 0.6 r30, 0.86 r66 out, 1.2 r24, 1.6",
      conch: "0.12, 0.38 y-7 r-9 out, 0.64 y3, 0.92 y-7 r9 out, 1.18 y3, 1.4",
      brows: "0.1, 0.3 y-5 out, 1.3 y-5, 1.6",
      "back-fin": flutter(2.4),
    },
    looks: {
      tail: "0.12 tap 0.16, 0.56 rest 0.12, 0.68 tap 0.16, 1.1 rest 0.14",
      eyes: "0.12 glad, 1.7 open",
    },
  },
  // The whole song.
  record: {
    seconds: 4,
    still: 1.1,
    parts: {
      all: "0, 0.2 y2 q0.9 b8 out, 0.52 x26 y-8 q1.08 b5 back, 0.7 x26 q0.94 b2, 0.95 x26 y-7 q1.06 b9 out, 1.2 x26 q0.94 b1, 1.45 x26 y-7 q1.06 b9 out, 1.7 x26 q0.94 b1, 1.95 x26 y-7 q1.06 b9 out, 2.2 x26 q0.94 b1, 2.45 x26 q1.08 b10 out, 3 x26 q1.1 b11, 3.2 q0.92 out, 3.45 q1.03, 3.65",
      head: "0, 0.2 r-10 out, 0.52 r24 back, 0.95 r29, 1.2 r21, 1.45 r29, 1.7 r21, 1.95 r29, 2.2 r21, 2.5 r32, 3 r33, 3.25 r-6 out, 3.5",
      conch: `0, 0.2 y6, 0.48 ${lips} back, 3 ${lips}, 3.26 back, 3.4 y3, 3.56`,
      fin: "0.1, 0.5 r34 out, 0.95 r54, 1.2 r24, 1.45 r54, 1.7 r24, 1.95 r54, 2.2 r24, 2.5 r60, 3 r60, 3.3 r-6, 3.5",
      brows: "0.2, 0.5 y-5 out, 3 y-5, 3.3",
      "back-fin": flutter(4),
      "note-1": rise(0.8, -14),
      "note-2": rise(1.3, 8),
      "note-3": rise(1.9, 14),
    },
    looks: {
      tail: "0.2 play 0.28, 3 rest 0.26",
      eyes: "0.12 shut, 0.34 glad, 3.2 open",
      mouth: "0.42 blow, 3.05 smirk",
    },
  },
  // Drums on the conch.
  wait: {
    seconds: 2.4,
    loops: true,
    still: 0,
    parts: {
      all: "0, 0.3 q0.97 b-2, 0.6, 0.9 q0.97 b-2, 1.2, 1.5 q0.97 b2, 1.8, 2.1 q0.97 b2, 2.4",
      head: "0, 0.3 r7, 0.6 r-3, 0.9 r7, 1.2 r-3, 1.5 r7, 1.8 r-3, 2.1 r7, 2.4",
      fin: "0 r14, 0.15 r-26 in, 0.3 r14 out, 0.45 r-26 in, 0.6 r14 out, 0.9 r20, 1.05 r-30 in, 1.2 r14 out, 1.35 r-26 in, 1.5 r14 out, 1.65 r-26 in, 1.8 r14 out, 2.1 r20, 2.25 r-30 in, 2.4 r14 out",
      conch:
        "0.12, 0.18 y3 out, 0.3, 0.42, 0.48 y3 out, 0.6, 1.02, 1.08 y4 out, 1.2, 1.32, 1.38 y3 out, 1.5, 1.62, 1.68 y3 out, 1.8, 2.22, 2.28 y4 out, 2.4",
      "back-fin": flutter(2.4),
    },
    looks: {
      tail: "0.6 tap 0.2, 0.95 rest 0.2, 1.8 tap 0.2, 2.15 rest 0.2",
      eyes: "0.95 shut, 1.1 open",
    },
  },
  // In the conch you can hear the sea.
  empty: {
    seconds: 6,
    loops: true,
    still: 1.6,
    parts: {
      all: "0, 0.2 q0.95 b-4 out, 0.55 x-12 q1.02 b-3 back, 1.4 x-12 b1, 2.2 x-12 b-4, 3 x-12 b1, 3.6 x-12 b-3, 3.95 q0.96 b3 out, 4.2",
      head: "0, 0.2 r-7 out, 0.55 r10 back, 1.4 r14, 2.2 r8, 3 r14, 3.6 r10, 3.9 r-4 out, 4.2",
      conch:
        "0, 0.2 y5, 0.36 x60 y30 r40, 0.55 x139 y-46 r118 s1.05 out, 3.6 x139 y-46 r118 s1.05, 3.78 x60 y30 r40, 3.95, 4.1 y3, 4.25",
      fin: "0.2, 0.55 r-12, 1.4 r4, 2.2 r-12, 3 r4, 3.8, 4.4, 4.6 r44 out, 5.2 r44, 5.5",
      brows: "0.3, 0.6 y-4 out, 3.6 y-4, 4.3 y-5, 5.2 y-5, 5.5",
      "back-fin": flutter(6),
    },
    looks: {
      tail: "0.2 listen 0.36, 3.6 rest 0.36",
      eyes: "0.4 shut, 3.7 open, 5.4 shut, 5.55 open",
    },
  },
  // It has water inside.
  error: {
    seconds: 5.4,
    loops: true,
    still: 1.2,
    parts: {
      all: "0, 0.16 q0.95 out, 0.4 q1.02 b-3 out, 0.7 b-3, 0.8 x3 b-3, 0.9 x-3 b-3, 1 x3 b-3, 1.1 x-3 b-3, 1.2 x3 b-3, 1.3 b-3, 2.3 b-3, 2.4 x3 b-3, 2.5 x-3 b-3, 2.6 x3 b-3, 2.7 x-3 b-3, 2.8 b-3, 3.8 b-3, 4.1 q0.97 out, 4.4",
      head: "0, 0.2 r4, 0.45 r-10 out, 3.8 r-8, 4.1 r2, 4.4",
      conch:
        "0, 0.16 y3, 0.4 x-23 y-4 r44 s1.08 back, 0.7 x-23 y-4 r44 s1.08, 0.8 x-20 y-12 r48 s1.08, 0.9 x-25 y2 r40 s1.08, 1 x-20 y-12 r48 s1.08, 1.1 x-25 y2 r40 s1.08, 1.2 x-20 y-10 r48 s1.08, 1.3 x-23 y-4 r44 s1.08, 2.3 x-23 y-4 r44 s1.08, 2.4 x-20 y-12 r48 s1.08, 2.5 x-25 y2 r40 s1.08, 2.6 x-20 y-12 r48 s1.08, 2.7 x-25 y2 r40 s1.08, 2.8 x-23 y-4 r44 s1.08, 3.8 x-23 y-4 r44 s1.08, 4.1, 4.2 y3, 4.35",
      brows: "0.2, 0.45 y3 r-6 out, 3.8 y3 r-6, 4.1",
      fin: "0.2, 0.45 r-14 out, 3.8 r-14, 4.1",
      "drop-1": falls(1.2),
      "drop-2": falls(2.65),
      "back-fin": flutter(5.4),
    },
    looks: {
      tail: "0.16 drip 0.26, 3.8 rest 0.3",
      mouth: "0.3 worried, 4 smirk",
      eyes: "0.7 shut, 1.3 open, 2.3 shut, 2.8 open, 4.7 shut, 4.86 open",
    },
  },
  whims: [
    // Hums, with his eyes shut.
    {
      seconds: 4.8,
      still: 0,
      parts: {
        all: "0, 0.6 b-7, 1.2 y-2 q1.02, 1.8 b7, 2.4 y-2 q1.02, 3 b-7, 3.6 y-2 q1.02, 4.2 b4, 4.8",
        head: "0, 0.6 r-9, 1.2 r3, 1.8 r12, 2.4 r3, 3 r-9, 3.6 r3, 4.2 r8, 4.8",
        fin: "0, 0.6 r16, 1.8 r-14, 3 r16, 4.2 r-8, 4.8",
        "back-fin": flutter(4.8),
        "note-2": rise(0.9, -10),
        "note-3": rise(2.1, 10),
      },
      looks: {
        eyes: "0.3 glad, 4.2 open",
        tail: "0.6 tap 0.4, 1.8 rest 0.4, 3 tap 0.4, 4.2 rest 0.4",
      },
    },
    // Throws the conch and catches it.
    {
      seconds: 2.4,
      still: 0,
      parts: {
        all: "0, 0.2 q0.92 out, 0.42 q1.05 out, 0.9 q1.02, 1.12 q0.93 out, 1.35 q1.02, 1.55",
        conch:
          "0, 0.2 y7, 0.62 y-92 r180 out, 1.05 r360 in, 1.14 y7 r360 out, 1.32 r360, 2.4 r360 linear",
        head: "0.2, 0.55 r12 out, 1 r-8 in, 1.25 r3, 1.45",
        brows: "0.2, 0.45 y-5 out, 1 y-3, 1.2",
        fin: "0.2, 0.45 r40 out, 1 r10, 1.3",
        "back-fin": flutter(2.4),
      },
      looks: {
        tail: "0.2 tap 0.14, 0.95 rest 0.14",
        eyes: "1.12 glad, 2 open",
      },
    },
  ],
};
