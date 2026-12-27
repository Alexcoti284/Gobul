// The pieces of the banners, the frames and the pictures of a profile: flat and
// with the line of the logo, like everything else.

export const deep = "#0f2836";
export const width = 2400;
export const height = 240;

/** Always the same numbers, from 0 to 1, that look like chance. */
export const chance = (i: number, seed: number) =>
  Math.abs(Math.sin((i + 1) * seed) * 9973) % 1;

const round = (value: number) => Math.round(value * 10) / 10;

export const spread = (
  places: number[],
  draw: (x: number, i: number) => string,
) => places.map(draw).join("");

export const every = (from: number, to: number, count: number) =>
  Array.from({ length: count }, (_, i) =>
    round(from + ((to - from) * i) / (count - 1)),
  );

export const flat = (d: string, fill: string) =>
  `<path fill="${fill}" d="${d}"/>`;

export const line = (d: string, stroke = deep, thick = 5) =>
  `<path stroke="${stroke}" stroke-width="${thick}" d="${d}"/>`;

export const shape = (d: string, fill: string, thick = 5) =>
  `<path fill="${fill}" stroke="${deep}" stroke-width="${thick}" d="${d}"/>`;

export const oval = (x: number, y: number, r: number, ry = r) =>
  `M${x - r} ${y}a${r} ${ry} 0 1 0 ${2 * r} 0a${r} ${ry} 0 1 0 ${-2 * r} 0Z`;

export const at = (x: number, y: number, size: number, inside: string) =>
  `<g transform="translate(${x} ${y}) scale(${size})">${inside}</g>`;

export const sky = (colour: string, from = 0) =>
  flat(`M0 ${from}H${width}V${height}H0Z`, colour);

/** Curves that end as high as they start, so that the drawing joins with itself.
 *  "inked" draws the line of the crests too. */
export function waves(
  y: number,
  lift: number,
  count: number,
  colour: string,
  { seed = 1, inked = false } = {},
) {
  const step = width / count;
  const crests = Array.from({ length: count }, (_, i) => {
    const [up, down] = [chance(i, seed), chance(i, seed + 2)].map((value) =>
      round(lift * (1.3 + value * 1.4)),
    );
    return `q${round(step / 4)} ${-up} ${round(step / 2)} 0q${round(step / 4)} ${down} ${round(step / 2)} 0`;
  }).join("");
  const d = `M0 ${y}${crests}`;
  return flat(`${d}V${height}H0Z`, colour) + (inked ? line(d) : "");
}

export function hills(
  y: number,
  lift: number,
  count: number,
  colour: string,
  seed = 1,
) {
  const step = width / count;
  const tops = Array.from(
    { length: count },
    (_, i) =>
      `q${round(step / 2)} ${-round(lift * (1.2 + chance(i, seed) * 1.6))} ${round(step)} 0`,
  ).join("");
  return flat(`M0 ${y}${tops}V${height}H0Z`, colour);
}

export const cloud = (x: number, y: number, size: number, colour = "#ffffff") =>
  at(
    x,
    y,
    size,
    flat(
      "M-50 16C-70 16 -72 -8 -52 -11C-50 -32 -20 -38 -8 -22C4 -38 34 -32 36 -13C58 -15 64 16 42 16Z",
      colour,
    ),
  );

export const gull = (x: number, y: number) =>
  line(`M${x - 15} ${y}q9 -10 15 3q6 -13 15 -3`, deep, 4);

export const star = (x: number, y: number, isBig: boolean) =>
  isBig
    ? line(`M${x} ${y - 6}v12M${x - 6} ${y}h12`, "#f8dd9e", 3)
    : line(`M${x} ${y}h.01`, "#ffffff", 4);

export const boat = (x: number, y: number, size: number, sail = "#ffffff") =>
  at(
    x,
    y,
    size,
    shape("M5 -64C27 -46 35 -26 35 -10H5Z", sail) +
      shape("M-5 -54C-17 -38 -27 -24 -29 -10H-5Z", "#eebc56") +
      line("M0 -70V2") +
      shape("M-44 0H44C42 14 36 22 28 26H-28C-36 22 -42 14 -44 0Z", "#e67a5e"),
  );

export const poplar = (x: number, y: number, size: number) =>
  at(
    x,
    y,
    size,
    line("M0 8V-30", deep, 7) +
      shape("M0 -14C-19 -26 -17 -78 0 -104C17 -78 19 -26 0 -14Z", "#6fa06d") +
      line("M0 -34V-62M0 -44L8 -52", deep, 3.5),
  );

export const pine = (x: number, y: number, size: number) =>
  at(
    x,
    y,
    size,
    line("M0 6V-8", deep, 7) +
      shape(
        "M0 -84L17 -54H9L25 -28H13L31 0H-31L-13 -28H-25L-9 -54H-17Z",
        "#4d8b6c",
      ),
  );

export const reeds = (x: number, y: number) =>
  line(
    `M${x} ${y}q-3 -30 -8 -48M${x + 9} ${y}q1 -34 2 -60M${x + 18} ${y}q4 -24 12 -38`,
    deep,
    4,
  ) +
  [
    [x - 8, y - 50],
    [x + 11, y - 62],
    [x + 31, y - 40],
  ]
    .map(
      ([x, y]) =>
        line(`M${x} ${y}v-12`, deep, 12) + line(`M${x} ${y}v-12`, "#a5714a", 5),
    )
    .join("");

/** A ribbon of seaweed that sways. */
export const weed = (x: number, y: number, tall: number, colour: string) => {
  const step = round(tall / 4);
  const d = `M${x} ${y}c-11 ${-step / 2} -11 ${-step / 2} 0 ${-step}s11 ${-step / 2} 0 ${-step}s-11 ${-step / 2} 0 ${-step}s9 ${-step / 2} 3 ${-step}`;
  return line(d, deep, 17) + line(d, colour, 8);
};

export const fish = (x: number, y: number, size: number, colour: string) =>
  at(
    x,
    y,
    size,
    shape("M22 0L46 -17C41 -6 41 6 46 17Z", colour) +
      shape("M-34 0C-22 -21 12 -23 28 0C12 23 -22 21 -34 0Z", colour) +
      line("M-18 -4h.01", deep, 8) +
      line("M-4 -9Q3 0 -4 9", deep, 4),
  );

export const bubbles = (x: number, y: number) =>
  [
    [0, 0, 6],
    [13, -20, 4],
    [-4, -36, 3],
  ]
    .map(([dx, dy, r]) => line(oval(x + dx, y + dy, r), "#ffffff", 3))
    .join("");

export const jellyfish = (x: number, y: number, size: number, colour: string) =>
  at(
    x,
    y,
    size,
    line(
      "M-16 6C-22 20 -10 28 -16 46M0 6C-6 24 6 32 0 54M16 6C10 20 22 28 16 46",
      colour,
      5,
    ) +
      shape(
        "M-30 6C-32 -20 -18 -34 0 -34S32 -20 30 6C22 14 16 12 10 5C4 13 -4 13 -10 5C-16 12 -22 14 -30 6Z",
        colour,
      ),
  );

export const lighthouse = (x: number, y: number, size: number) =>
  at(
    x,
    y,
    size,
    shape("M-24 -100H24L38 0H-38Z", "#ffffff") +
      shape(
        "M-27.400 -76H27.400L31.300 -48H-31.300ZM-35.200 -20H35.200L38 0H-38Z",
        "#e67a5e",
      ) +
      shape("M-18 -136H18V-106H-18Z", "#eebc56") +
      shape("M-24 -136Q0 -170 24 -136Z", "#e67a5e") +
      shape("M-30 -106H30V-98H-30Z", "#ffffff"),
  );

export const house = (
  x: number,
  y: number,
  [wide, tall]: [number, number],
  wall: string,
) =>
  shape(`M${x} ${y}V${y - tall}H${x + wide}V${y}Z`, wall) +
  shape(
    `M${x - 6} ${y - tall}L${x + wide / 2} ${y - tall - 22}L${x + wide + 6} ${y - tall}Z`,
    "#c9604a",
  ) +
  spread(wide > 50 ? [0.28, 0.72] : [0.5], (share) =>
    flat(`M${round(x + wide * share) - 6} ${y - tall + 14}h12v17h-12Z`, deep),
  ) +
  flat(`M${x + wide / 2 - 7} ${y}v-22h14v22Z`, "#21797f");
