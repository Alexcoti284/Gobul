// Draws what a profile is dressed up with into public/kit: the banners, the frames
// and the pictures. Run it with "npm run build:kit" after touching a drawing or
// one of the cast; the SVG files are committed.
import { createHash } from "node:crypto";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";

import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { Candil } from "../components/cast/candil";
import { Cranc } from "../components/cast/cranc";
import { Gavina } from "../components/cast/gavina";
import { Gobul } from "../components/cast/gobul";
import { Rumbo } from "../components/cast/rumbo";
import type { Who } from "../data/characters";
import { banners } from "./kit/banners";
import { deep, height, width } from "./kit/draw";
import { frames } from "./kit/frames";
import { pictures } from "./kit/pictures";

const svg = (box: string, inside: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" fill="none" stroke-linecap="round" stroke-linejoin="round">${inside}</svg>\n`;

// The colours that the cast takes from app/globals.css.
const palette: Record<string, string> = {
  coral: "#e67a5e",
  "coral-edge": "#b4523a",
  deep,
  sun: "#eebc56",
  "sun-edge": "#b98630",
  teal: "#36abae",
  "teal-edge": "#21797f",
  white: "#ffffff",
};

/** Someone of the cast as a file on its own: without the drawings that are waiting
 *  for their turn, and with the colours written on each line. */
function still(drawing: ReactElement) {
  let hidden = 0; // how deep inside of something that is not seen
  return renderToStaticMarkup(drawing)
    .split(/(?=<)/)
    .filter((tag) => {
      if (
        tag.startsWith("<g") &&
        (hidden || /display:none|opacity:0/.test(tag))
      )
        hidden++;
      else if (tag.startsWith("</g") && hidden) return !hidden--;
      return !hidden;
    })
    .join("")
    .replace(/ data-[\w-]+="[^"]*"/g, "")
    .replace(/ class="([^"]*)"/g, (_, names: string) =>
      names
        .split(" ")
        .map((name) => name.match(/^(fill|stroke)-(.+)$/))
        .map((found) => found && ` ${found[1]}="${palette[found[2]]}"`)
        .join(""),
    );
}

const faces: Record<Who, { on: string; box: string; drawing: ReactElement }> = {
  gobul: {
    on: "#b2dedd",
    box: "4 10 248 248",
    drawing: <Gobul hat="felt" skin="river" />,
  },
  gavina: { on: "#f8dd9e", box: "44 -18 188 188", drawing: <Gavina /> },
  cranc: { on: "#cfe7ee", box: "20 14 216 216", drawing: <Cranc /> },
  candil: { on: "#17344a", box: "-2 -26 260 260", drawing: <Candil /> },
  rumbo: { on: "#f3ab88", box: "26 -20 172 172", drawing: <Rumbo /> },
};

const files: Record<string, string> = {};
for (const [id, draw] of Object.entries(banners))
  files[`banner-${id}`] = svg(`0 0 ${width} ${height}`, draw());
for (const [id, draw] of Object.entries(frames))
  files[`frame-${id}`] = svg("0 0 100 100", draw());
for (const [id, draw] of Object.entries(pictures))
  files[`avatar-${id}`] = svg("0 0 100 100", draw());
for (const [who, { on, box, drawing }] of Object.entries(faces))
  files[`avatar-face-${who}`] = svg(
    box,
    `<path fill="${on}" d="M-99 -99H399V399H-99Z"/><g stroke="${deep}" stroke-width="8">${still(drawing)}</g>`,
  );

rmSync("public/kit", { recursive: true, force: true });
mkdirSync("public/kit", { recursive: true });
for (const [name, file] of Object.entries(files))
  writeFileSync(`public/kit/${name}.svg`, file);

const version = createHash("sha256")
  .update(Object.values(files).sort().join(""))
  .digest("hex")
  .slice(0, 8);
writeFileSync(
  "data/kit-art.ts",
  `// Written by "npm run build:kit". It goes in the address of each drawing, so that
// nobody keeps seeing the old ones after a change.
export const KIT_VERSION = "${version}";
`,
);
console.log(`${Object.keys(files).length} drawings in public/kit`);
