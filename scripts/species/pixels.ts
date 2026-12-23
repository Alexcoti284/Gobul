// Turns the smooth drawings into pixel art: few colours, a dark outline, light
// from above and eyes placed by hand.
import sharp from "sharp";

export const width = 50;
export const height = 30;

const zoom = 10; // each pixel is chosen among this many, squared
const ink = 0x15324a;

type Colour = number; // 0xrrggbb

const parts = (c: Colour) => [c >> 16, (c >> 8) & 255, c & 255];
const mix = (a: Colour, b: Colour, share: number) => {
  const other = parts(b);
  return parts(a).reduce(
    (sum, v, i) => sum * 256 + Math.round(v + (other[i] - v) * share),
    0,
  );
};

// How different two colours look, closer to the eye than plain RGB.
function distance(a: Colour, b: Colour) {
  const [x, y] = [parts(a), parts(b)];
  const red = (x[0] + y[0]) / 512;
  const [r, g, bl] = x.map((v, i) => v - y[i]);
  return Math.sqrt((2 + red) * r * r + 4 * g * g + (3 - red) * bl * bl);
}

const bigEye = [".ii.", "ihkk", "ikkk", ".kk."];
const smallEye = ["iii", "ihk", "ikk"];
const eyePattern =
  /<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)" fill="#(\w+)"\/><circle [^>]+ fill="#15324a"\/><circle [^>]+ fill="#ffffff"\/>/g;

// Takes a drawing of 200 × 120 and returns its pixels in RGBA.
export async function toPixels(drawing: string) {
  const eyes = [...drawing.matchAll(eyePattern)];
  // A little margin leaves room for the outline.
  const svg = drawing
    .replaceAll(eyePattern, "")
    .replace(
      /<svg ([^>]*)viewBox="[^"]+"/,
      `<svg $1 viewBox="-4 -2.4 208 124.8" width="${width * zoom}" height="${height * zoom}" shape-rendering="crispEdges"`,
    );
  const data = await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer();

  // Which colours fall in each pixel, and how much.
  const total = new Map<Colour, number>();
  const cells = Array.from({ length: width * height }, (_, cell) => {
    const left = (cell % width) * zoom;
    const top = Math.floor(cell / width) * zoom;
    const colours = new Map<Colour, number>();
    let solid = 0;
    for (let i = 0; i < zoom * zoom; i++) {
      const at =
        ((top + Math.floor(i / zoom)) * width * zoom + left + (i % zoom)) * 4;
      if (data[at + 3] < 128) continue;
      const colour = data.readUIntBE(at, 3);
      colours.set(colour, (colours.get(colour) ?? 0) + 1);
      total.set(colour, (total.get(colour) ?? 0) + 1);
      solid++;
    }
    return solid < zoom * zoom * 0.45 ? null : colours;
  });

  const palette: Colour[] = [];
  for (const [colour] of [...total].sort((a, b) => b[1] - a[1])) {
    if (palette.length === 10) break;
    if (palette.every((c) => distance(c, colour) > 38)) palette.push(colour);
  }
  const nearest = (colour: Colour) =>
    palette.reduce((a, b) =>
      distance(b, colour) < distance(a, colour) ? b : a,
    );

  // The colour with most votes wins. Scarce ones count more, or stripes and
  // spots would be lost.
  const flat = cells.map((colours) => {
    if (!colours) return null;
    const votes = new Map<Colour, number>();
    for (const [colour, count] of colours) {
      const weight = 1 + 1.1 / Math.sqrt(1 + total.get(colour)! / 400);
      const winner = nearest(colour);
      votes.set(winner, (votes.get(winner) ?? 0) + count * weight);
    }
    return [...votes].reduce((a, b) => (b[1] > a[1] ? b : a))[0];
  });
  const at = (x: number, y: number) =>
    x < 0 || y < 0 || x >= width || y >= height ? null : flat[y * width + x];

  const pixels = flat.map((colour, i) => {
    const [x, y] = [i % width, Math.floor(i / width)];
    const [above, below] = [at(x, y - 1), at(x, y + 1)];
    if (colour === null) {
      const beside = [below, at(x + 1, y), above, at(x - 1, y)].find(
        (c) => c !== null,
      );
      return beside === undefined ? null : mix(beside, ink, 0.78);
    }
    if (above === null && below !== null) return mix(colour, 0xffffff, 0.22);
    if (below === null && above !== null) return mix(colour, ink, 0.25);
    return colour;
  });

  for (const [, cx, cy, radius, iris] of eyes) {
    const unit = width / 208;
    const art = Number(radius) * unit >= 1.55 ? bigEye : smallEye;
    const left = Math.round((Number(cx) + 4) * unit - art.length / 2);
    const top = Math.round((Number(cy) + 2.4) * unit - art.length / 2);
    const colours: Record<string, Colour> = {
      i: parseInt(iris, 16),
      h: 0xffffff,
      k: 0x10253a,
    };
    art.forEach((row, y) =>
      [...row].forEach((key, x) => {
        // The white of the eye never sticks out of the head.
        if (key === "." || (key === "i" && at(left + x, top + y) === null)) {
          return;
        }
        pixels[(top + y) * width + left + x] = colours[key];
      }),
    );
  }

  const out = Buffer.alloc(width * height * 4);
  pixels.forEach((colour, i) => {
    if (colour !== null) out.writeUInt32BE(colour * 256 + 255, i * 4);
  });
  return out;
}
