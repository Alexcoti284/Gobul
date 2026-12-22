// "Photos" for the demo data, made with the app's own drawings so that no
// pictures of other people are needed.
import { readFileSync } from "node:fs";
import sharp from "sharp";

import type { SpeciesId } from "@/data/catalog";

export type Ground = "deck" | "sand" | "grass";
type Random = () => number;

const width = 1200;
const height = 900;

const times = (count: number, draw: (i: number) => string) =>
  Array.from({ length: count }, (_, i) => draw(i)).join("");
const rect = (y: number, h: number, fill: string) =>
  `<rect y="${y}" width="${width}" height="${h}" fill="${fill}"/>`;

export const grounds: Record<Ground, (random: Random) => string> = {
  deck: (random) =>
    times(6, (i) => {
      const y = i * 150;
      const x = 80 + random() * 200;
      return (
        rect(y, 150, ["#d8b98f", "#d2b187", "#dcbf97"][i % 3]) +
        rect(y + 143, 7, "#a98660") +
        `<path d="M0 ${y + 40 + random() * 60}q300 ${random() * 30 - 15} 600 0t600 0" fill="none" stroke="#c4a074" stroke-width="4"/>` +
        times(
          2,
          (n) =>
            `<circle cx="${x + n * 760}" cy="${y + 72}" r="8" fill="#96744f"/>`,
        )
      );
    }),
  sand: (random) =>
    rect(0, height, "#f1e0ba") +
    times(
      9,
      (i) =>
        `<path d="M-20 ${60 + i * 105}q200 ${-40 + random() * 20} 410 0t410 0t420 0" fill="none" stroke="#e6d0a0" stroke-width="10" stroke-linecap="round"/>`,
    ) +
    times(
      90,
      () =>
        `<circle cx="${random() * width}" cy="${random() * height}" r="${2 + random() * 4}" fill="#cfb47f"/>`,
    ),
  grass: (random) =>
    rect(0, height, "#b9c08c") +
    times(170, () => {
      const [x, y] = [random() * width, random() * height];
      const lean = random() * 40 - 20;
      return `<path d="M${x} ${y}q${lean / 2} -30 ${lean} -60" fill="none" stroke="${random() > 0.5 ? "#a3ad74" : "#cbd0a2"}" stroke-width="7" stroke-linecap="round"/>`;
    }),
};

const drawing = (id: SpeciesId, box: string) =>
  readFileSync(`public/species/${id}.svg`, "utf8").replace(
    "<svg ",
    `<svg ${box} `,
  );

async function toFile(svg: string) {
  const image = await sharp(Buffer.from(svg)).webp({ quality: 92 }).toBuffer();
  return new File([new Uint8Array(image)], "photo.webp");
}

export function catchPhoto(id: SpeciesId, ground: Ground, random: Random) {
  const tilt = random() * 26 - 13;
  return toFile(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
      ${grounds[ground](random)}
      <g transform="rotate(${tilt} 600 450)">
        <ellipse cx="600" cy="520" rx="430" ry="95" fill="#22384a" opacity=".16"/>
        ${drawing(id, 'x="70" y="132" width="1060" height="636"')}
      </g>
    </svg>`,
  );
}

export const avatarPhoto = (id: SpeciesId, color: string) =>
  toFile(
    `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480">
      <rect width="480" height="480" fill="${color}"/>
      ${drawing(id, 'x="20" y="108" width="440" height="264"')}
    </svg>`,
  );
