// The catfish of the logo as pixel art. Each part is drawn as a flat shape,
// turned into pixels and outlined on its own; eyes, mouths and props are little
// grids placed on top. A pose only says what is different from resting.
import sharp from "sharp";

export const size = 56;

// Drawn in the units of the logo, which is 256 wide.
const unit = 256 / 48;
const left = (256 - size * unit) / 2;
const top = 242 - size * unit;

type Point = [x: number, y: number];
type Grid = string[];

const colours: Record<string, string> = {
  k: "#15324a",
  w: "#ffffff",
  r: "#de5f4a",
  c: "#ff8872",
  y: "#ffcb57",
  b: "#2a6fb0",
  s: "#8fbfe2",
  z: "#5b94c4",
  t: "#2fc6bc",
  o: "#a9743f",
};
const skin = "#79bbe3";
const shine = "#a9d6f1";
const whiskerBlue = "#4f9bcb";
const chin = "#e3f1fb";
const chinShade = "#c3def1";
const felt = "#f3cd85";
const feltShade = "#dba95a";

// The right whisker, from the corner of the mouth to the tip. The left one is
// its mirror. They are the arms of the character.
export const whiskers = {
  rest: [198, 182, 234, 172, 244, 126, 234, 90, 214, 82],
  sway: [198, 182, 235, 173, 247, 129, 239, 92, 220, 80],
  out: [198, 182, 232, 178, 247, 142, 246, 100, 232, 74],
  up: [198, 180, 234, 172, 248, 128, 246, 78, 238, 36],
  high: [198, 178, 232, 166, 242, 118, 236, 64, 218, 22],
  wide: [198, 180, 232, 178, 254, 144, 264, 100, 268, 58],
  bent: [198, 180, 234, 176, 254, 138, 246, 92, 222, 62],
  hat: [198, 182, 238, 168, 246, 118, 222, 84, 180, 82],
  hatUp: [198, 182, 238, 164, 250, 108, 232, 54, 190, 34],
  low: [198, 184, 226, 188, 241, 200, 246, 218, 240, 236],
  hold: [198, 182, 230, 180, 246, 164, 246, 142, 234, 130],
  pull: [198, 182, 232, 176, 250, 148, 248, 116, 232, 100],
  desk: [198, 184, 226, 194, 230, 214, 208, 224, 182, 218],
} satisfies Record<string, number[]>;

const eyes = {
  calm: ["kkkkk", ".kkk.", ".kk.."],
  shut: ["k...k", ".kkk."],
  happy: [".kkk.", "kk.kk", "k...k"],
  wide: ["kkkk", "wwww", "wkkw", "wkkw", "wwww"],
  left: ["kkkk", "wwww", "kkww", "kkww", "wwww"],
  right: ["kkkk", "wwww", "wwkk", "wwkk", "wwww"],
  down: ["kkkk", "wwww", "wwww", "wkkw", "wkkw"],
  love: ["rr.rr", "rrrrr", "rrrrr", ".rrr.", "..r.."],
} satisfies Record<string, Grid>;

const mouths = {
  flat: ["k........k", ".k......k."],
  grin: ["k..........k", ".kk......kk.", "...kkkkkk..."],
  smile: [
    "kkkkkkkkkkkk",
    "kkkkkkkkkkkk",
    ".krrrrrrrrk.",
    "..kkrrrrkk..",
    "....kkkk....",
  ],
  oh: [".kk.", "kkkk", "kkkk", ".kk."],
  sad: ["..kkkk..", ".kk..kk."],
} satisfies Record<string, Grid>;

export type Pose = {
  y?: number; // everything, upwards when negative
  wide?: number;
  tall?: number;
  tilt?: number; // degrees
  left?: keyof typeof whiskers;
  right?: keyof typeof whiskers;
  eyes?: keyof typeof eyes;
  leftEye?: keyof typeof eyes;
  mouth?: keyof typeof mouths;
  hat?: [x: number, y: number, tilt?: number];
  // Grids placed by their top left pixel, over or behind the character.
  props?: [grid: Grid, x: number, y: number][];
  behind?: [grid: Grid, x: number, y: number][];
};

function curve(flat: number[], mirror?: boolean) {
  const points: Point[] = [];
  for (let i = 0; i < flat.length; i += 2) {
    points.push([mirror ? 256 - flat[i] : flat[i], flat[i + 1]]);
  }
  let d = `M${points[0]}`;
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b] = [points[Math.max(0, i - 1)], points[i]];
    const [c, e] = [points[i + 1], points[Math.min(points.length - 1, i + 2)]];
    d += `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c}`;
  }
  return d;
}

const pixelsOf = (shapes: string) =>
  sharp(
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${left} ${top} ${size * unit} ${size * unit}" shape-rendering="crispEdges">${shapes}</svg>`,
    ),
  )
    .ensureAlpha()
    .raw()
    .toBuffer();

export async function drawPose(pose: Pose) {
  const { y = 0, wide = 1, tall = 1, tilt = 0 } = pose;
  const { hat = [0, 0], mouth = "flat" } = pose;
  const { left: leftArm = "rest", right: rightArm = "rest" } = pose;

  const image = Buffer.alloc(size * size * 4);
  const paint = (px: number, py: number, colour: string) => {
    if (px < 0 || py < 0 || px >= size || py >= size) return;
    image.writeUInt32BE(
      parseInt(colour.slice(1), 16) * 256 + 255,
      (py * size + px) * 4,
    );
  };
  const place = (grid: Grid, px: number, py: number, mirror?: boolean) =>
    grid.forEach((row, j) =>
      [...row].forEach((key, i) => {
        if (key === ".") return;
        paint(px + (mirror ? row.length - 1 - i : i), py + j, colours[key]);
      }),
    );
  const add = async (shapes: string, outlined = true) => {
    const part = await pixelsOf(shapes);
    const isOn = (px: number, py: number) =>
      px >= 0 &&
      py >= 0 &&
      px < size &&
      py < size &&
      part[(py * size + px) * 4 + 3] > 127;
    for (let py = 0; py < size; py++) {
      for (let px = 0; px < size; px++) {
        const at = (py * size + px) * 4;
        if (isOn(px, py)) part.copy(image, at, at, at + 4);
        else if (
          outlined &&
          (isOn(px - 1, py) ||
            isOn(px + 1, py) ||
            isOn(px, py - 1) ||
            isOn(px, py + 1))
        ) {
          paint(px, py, colours.k);
        }
      }
    }
  };

  const move = `translate(0 ${y}) rotate(${tilt} 128 200) translate(128 236) scale(${wide} ${tall}) translate(-128 -236)`;
  const arm = (d: string) =>
    `<path fill="none" stroke="${whiskerBlue}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;
  const [leftFlat, rightFlat] = [whiskers[leftArm], whiskers[rightArm]];

  for (const prop of pose.behind ?? []) place(...prop);
  await add(
    `<g transform="${move}">${arm(curve(leftFlat, true))}${arm(curve(rightFlat))}</g>`,
  );
  await add(`<g transform="${move}">
    <path fill="${skin}" d="M44 160C44 128 80 109 128 109C176 109 212 128 212 160C212 170 206 178 198 184H58C50 178 44 170 44 160Z"/>
    <path fill="${shine}" d="M62 140C74 122 100 115 128 115V124C104 124 84 132 74 146Z"/>
    <path fill="${chin}" d="M56 180C82 178 98 164 128 164C158 164 174 178 200 180C206 188 206 196 202 204C188 224 162 233 128 233C94 233 68 224 54 204C50 196 50 188 56 180Z"/>
    <path fill="${chinShade}" d="M54 202C68 220 94 226 128 226C162 226 188 220 202 202C190 226 162 235 128 235C94 235 66 226 54 202Z"/>
  </g>`);
  // The lip runs into the whiskers, over the outline of the head.
  await add(
    `<g transform="${move}">
      <path fill="none" stroke="${whiskerBlue}" stroke-width="11" d="M58 182C82 179 98 167 128 167C158 167 174 179 198 182"/>
      ${arm(curve(leftFlat.slice(0, 4), true))}${arm(curve(rightFlat.slice(0, 4)))}
    </g>`,
    false,
  );

  // Where a point of the head ends up, in pixels.
  const onHead = (px: number, py: number): Point => {
    const angle = (tilt * Math.PI) / 180;
    const dx = (px - 128) * wide;
    const dy = 236 + (py - 236) * tall - 200;
    return [
      (128 + dx * Math.cos(angle) - dy * Math.sin(angle) - left) / unit,
      (200 + dx * Math.sin(angle) + dy * Math.cos(angle) + y - top) / unit,
    ];
  };
  const centre = (grid: Grid, [px, py]: Point, mirror?: boolean) =>
    place(
      grid,
      Math.round(px - grid[0].length / 2),
      Math.round(py - grid.length / 2),
      mirror,
    );
  const look = pose.eyes ?? "calm";
  centre(eyes[pose.leftEye ?? look], onHead(80, 147));
  centre(eyes[look], onHead(176, 147), look === "calm");
  for (const x of [116, 140]) centre(["k"], onHead(x, 147));
  centre(mouths[mouth], onHead(128, 201));

  await add(`<g transform="${move} translate(${hat[0]} ${hat[1]}) rotate(${hat[2] ?? 0} 128 96)">
    <path fill="${felt}" d="M101 92L97 42C97 28 111 26 119 31C125 35 131 35 137 31C145 26 159 28 159 42L155 92Z"/>
    <path fill="${feltShade}" d="M144 92L146 34C152 28 159 32 159 42L155 92Z"/>
    <path fill="${colours.c}" d="M99 74C117 80 139 80 157 74L156 93H100Z"/>
    <path fill="${felt}" d="M80 86C92 94 108 96 128 96C148 96 164 94 176 86C178 98 160 107 128 107C96 107 78 98 80 86Z"/>
  </g>`);
  for (const prop of pose.props ?? []) place(...prop);
  return image;
}
