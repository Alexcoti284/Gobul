// Draws every species into public/species, as pixel art. Run it with
// "npm run build:species" after touching a drawing; the files are committed.
import { mkdirSync } from "node:fs";
import sharp from "sharp";

import { speciesIds } from "../data/catalog";
import { drawSpecies } from "./species/drawings";
import { height, toPixels, width } from "./species/pixels";

mkdirSync("public/species", { recursive: true });
for (const id of speciesIds) {
  await sharp(await toPixels(drawSpecies(id)), {
    raw: { width, height, channels: 4 },
  })
    .png({ palette: true, compressionLevel: 9 })
    .toFile(`public/species/${id}.png`);
}
console.log(`${speciesIds.length} species drawn`);
