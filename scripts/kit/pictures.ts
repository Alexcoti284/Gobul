import { boat, deep, flat, line, oval, shape, waves, width } from "./draw";

const ground = (colour: string) => flat("M0 0H100V100H0Z", colour);

/** The sea of the banners, seen from closer. */
const sea = (y: number, colour: string, seed: number) =>
  `<g transform="translate(-20 ${y}) scale(${200 / width} 1)">${waves(0, 3, 6, colour, { seed })}</g>`;

/** The same lines twice, thick and thin, so that they have an outline. */
const outlined = (d: string, colour: string) =>
  line(d, deep, 12) + line(d, colour, 5);

// The pictures of a profile that come in chests. A circle cuts the corners.
export const pictures = {
  lighthouse: () =>
    ground("#17344a") +
    flat("M50 34L-10 14V54ZM50 34L110 14V54Z", "#f8dd9e") +
    shape("M42 44H58L64 92H36Z", "#ffffff", 3.4) +
    shape("M40.8 54H59.3L60.8 66H39.3Z", "#e67a5e", 3.4) +
    shape("M43 26H57V41H43Z", "#eebc56", 3.4) +
    shape("M39 26Q50 12 61 26Z", "#e67a5e", 3.4) +
    shape("M38 40H62V45H38Z", "#ffffff", 3.4) +
    shape("M-6 84Q50 70 106 84V106H-6Z", "#2c7294", 3.4),

  anchor: () =>
    ground("#79bbe3") +
    outlined(
      `M50 33V79M37 42H63M24 60C26 74 38 80 50 80C62 80 74 74 76 60M24 60L18 67M24 60L32 65M76 60L82 67M76 60L68 65${oval(50, 26, 7)}`,
      "#ffffff",
    ),

  helm: () =>
    ground("#f3ab88") +
    outlined(
      `M14 50H86M50 14V86M24.500 24.500L75.500 75.500M75.500 24.500L24.500 75.500${oval(50, 50, 23)}`,
      "#c98a5b",
    ) +
    shape(oval(50, 50, 7), "#eebc56", 3.4),

  treasure: () =>
    ground("#36abae") +
    shape("M20 48C20 32 28 25 38 25H62C72 25 80 32 80 48Z", "#c98a5b", 3.8) +
    shape("M20 48H80V76H20Z", "#a5714a", 3.8) +
    shape("M30 26V76H38V25ZM62 25V76H70V26Z", "#eebc56", 3) +
    line("M20 48H80", deep, 3.8) +
    shape("M43 42H57V57H43Z", "#eebc56", 3.4) +
    line("M50 48V51", deep, 4),

  sailboat: () =>
    ground("#cfe7ee") +
    flat(oval(75, 28, 9), "#f8dd9e") +
    boat(49, 62, 0.72) +
    sea(76, "#36abae", 3) +
    sea(88, "#21797f", 5),

  lure: () =>
    ground("#b2dedd") +
    line(`M50 6V19${oval(50, 23, 4)}`, deep, 3.4) +
    line(
      "M36 60C36 72 30 74 27 70M36 60C36 72 42 74 45 70M60 80C60 90 54 92 51 88M60 80C60 90 66 92 69 88",
      deep,
      3.4,
    ) +
    shape(
      "M50 27C64 34 70 50 64 66C62 73 60 78 60 82C54 80 38 70 36 54C35 42 40 32 50 27Z",
      "#e67a5e",
      3.8,
    ) +
    shape(
      "M50 27C40 32 35 42 36 54C37 62 41 68 46 73C46 58 46 40 50 27Z",
      "#ffffff",
      3.8,
    ) +
    shape(oval(53, 42, 5), "#ffffff", 3.2) +
    line("M53 42h.01", deep, 5) +
    line("M58 54C59 58 58 62 57 65", deep, 3.4),
};
