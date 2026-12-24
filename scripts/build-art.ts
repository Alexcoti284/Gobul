// Draws everything that is low poly: characters, hats, icons and places. The
// models are in scripts/art and are rendered by the Chrome of this computer.
//   npm run build:art            all of it
//   npm run build:art -- icons   only one group: characters, icons, alone,
//                                places, habitats, models or landing
import { chromium } from "@playwright/test";
import { build } from "esbuild";
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { gzipSync } from "node:zlib";
import sharp from "sharp";

import { cast, type Who } from "../data/characters";
import { modelCredits } from "../data/credits";
import { skins } from "../data/rewards";

const only = process.argv[2];
const wanted = (group: string) => !only || only === group;

const root = path.resolve(import.meta.dirname, "..");
const pictures = path.join(root, "public/art");
const data = path.join(root, "data/art");

const { outputFiles } = await build({
  entryPoints: [path.join(root, "scripts/art/studio.ts")],
  bundle: true,
  write: false,
  format: "iife",
  loader: { ".glb": "dataurl" },
  alias: { "@": root },
});

const browser = await chromium.launch({
  channel: "chrome",
  args: ["--use-angle=d3d11", "--ignore-gpu-blocklist"],
});

/** A page of its own, so that several groups can be drawn at the same time. */
async function open() {
  const page = await browser.newPage();
  page.on("pageerror", (error) => console.error(error));
  await page.setContent("<!doctype html>");
  await page.addScriptTag({ content: outputFiles[0].text });
  return page;
}

async function save(file: string, png: string, quality = 84) {
  const target = path.join(pictures, `${file}.webp`);
  await mkdir(path.dirname(target), { recursive: true });
  const { size } = await sharp(Buffer.from(png, "base64"))
    .webp({ quality, effort: 6, smartSubsample: true })
    .toFile(target);
  console.log(`${file}.webp ${(size / 1024).toFixed(0)} KB`);
}

async function write(file: string, content: unknown) {
  const target = path.join(data, file);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, JSON.stringify(content) + "\n");
}

async function drawCharacters() {
  await rm(path.join(data, "moves"), { recursive: true, force: true });
  const all = await Promise.all(
    (Object.keys(cast) as Who[]).map(
      async (who) => [who, await drawCharacter(who)] as const,
    ),
  );
  await write("characters.json", Object.fromEntries(all));
}

async function drawCharacter(who: Who) {
  const page = await open();
  let hat: number[] | undefined;
  if (who === "gobul") {
    const { at, pictures } = await page.evaluate(() => window.studio.cutHats());
    hat = at;
    for (const { name, png } of pictures) await save(`hats/${name}`, png);
  }
  let parts: {
    name: string;
    hidden: boolean;
    at?: number[];
    sheet?: number[];
  }[] = [];
  for (const skin of who === "gobul" ? skins : [undefined]) {
    const cut = await page.evaluate(
      ([who, skin]) => window.studio.cut(who, skin),
      [who, skin] as const,
    );
    parts = cut.parts;
    await save(`characters/${skin ? `${who}-${skin}` : who}`, cut.png);
  }
  parts = parts.map((part) =>
    part.name === "hat" ? { ...part, at: hat } : part,
  );
  const places = Object.fromEntries(parts.map(({ name, at }) => [name, at!]));
  const used = new Set<string>();
  for (const gesture of cast[who]) {
    const move = await page.evaluate(
      ([who, gesture, places]) => window.studio.move(who, gesture, places),
      [who, gesture, places] as const,
    );
    for (const name of Object.keys(move.parts)) used.add(name);
    await write(`moves/${who}-${gesture}.json`, move);
  }
  // The order is from back to front.
  return parts
    .filter(({ name }) => used.has(name))
    .map(({ hidden, ...part }) => (hidden ? { ...part, hidden } : part));
}

async function drawIcons() {
  const page = await open();
  const png = await page.evaluate(() => window.studio.drawIcons(192));
  await save("icons", png, 88);
}

/** Big enough to be looked at: what comes out of the chests, among others. */
async function drawAlone() {
  const page = await open();
  const { hats, skins } = await page.evaluate(() => ({
    hats: window.studio.hats,
    skins: window.studio.skins,
  }));
  const list = [
    ...hats.map((name) => ["hat", name] as const),
    ...skins.map((name) => ["skin", name] as const),
    ...["streak", "streakOff"].map((name) => ["icon", name] as const),
  ];
  for (const [kind, name] of list)
    await save(
      `alone/${name}`,
      await page.evaluate(
        ([kind, name]) => window.studio.drawAlone(kind, name, 360),
        [kind, name] as const,
      ),
    );
}

async function drawPlaces() {
  const names = await (await open()).evaluate(() => window.studio.places);
  const half = Math.ceil(names.length / 2);
  await Promise.all(
    [names.slice(0, half), names.slice(half)].map(async (some) => {
      const page = await open();
      for (const name of some)
        for (const mood of ["light", "dark"] as const)
          await save(
            `places/${name}-${mood}`,
            await page.evaluate(
              ([name, mood]) => window.studio.drawScene(name, mood),
              [name, mood] as const,
            ),
            78,
          );
    }),
  );
}

// What is behind a species in the bestiary: corners of the reef without other
// fish, turned into pixels like the ones of the species. The river is the same
// water with less blue.
const RIVER = [
  [0.82, 0.12, 0],
  [0.05, 0.92, 0],
  [0.12, 0.34, 0.36],
] as [
  [number, number, number],
  [number, number, number],
  [number, number, number],
];
async function drawHabitats() {
  await mkdir(path.join(pictures, "habitats"), { recursive: true });
  for (const mood of ["light", "dark"]) {
    const reef = path.join(pictures, `places/reef-${mood}.webp`);
    const corner = (left: number, top: number, width: number) =>
      sharp(reef)
        .extract({ left, top, width, height: (width * 5) / 8 })
        .resize(96, 60)
        .removeAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true })
        .then(({ data, info }) => sharp(data, { raw: info }));
    const pictureOf = {
      sea: await corner(0, 0, 896),
      fresh: (await corner(1680, 110, 720)).recomb(RIVER),
    };
    for (const [habitat, picture] of Object.entries(pictureOf))
      await picture
        .png({ palette: true, colours: 20, dither: 0, effort: 10 })
        .toFile(path.join(pictures, `habitats/${habitat}-${mood}.png`));
  }
}

// The 3D of the landing travels as GLB, and those of other people have their
// picture in the credits.
async function exportModels() {
  const page = await open();
  await mkdir(path.join(root, "public/models"), { recursive: true });
  for (const name of await page.evaluate(() => window.studio.models)) {
    const { base64, faces } = await page.evaluate(
      (name) => window.studio.exportModel(name),
      name,
    );
    const file = Buffer.from(base64, "base64");
    await writeFile(path.join(root, `public/models/${name}.glb`), file);
    const sent = gzipSync(file).length;
    console.log(
      `${name}.glb ${faces} faces, ${(file.length / 1024).toFixed(0)} KB, ${(sent / 1024).toFixed(0)} KB gzipped`,
    );
  }
  for (const { file } of modelCredits)
    await save(
      `models/${file}`,
      await page.evaluate(
        (name) => window.studio.drawModel(name, 640, 400),
        file,
      ),
    );
}

// What the landing shows until the 3D arrives, and to those who do without it.
async function drawLanding() {
  const names = await (await open()).evaluate(() => window.studio.pictures);
  await Promise.all(
    (["light", "dark"] as const).map(async (mood) => {
      const page = await open();
      for (const name of names)
        await save(
          `landing/${name}-${mood}`,
          await page.evaluate(
            ([name, mood, pixels]) =>
              window.studio.drawPicture(name, mood, pixels),
            [name, mood, name.startsWith("sea") ? 2400 : 1000] as const,
          ),
          80,
        );
    }),
  );
}

await Promise.all([
  wanted("characters") && drawCharacters(),
  wanted("icons") && drawIcons(),
  wanted("alone") && drawAlone(),
  wanted("places") && drawPlaces(),
  wanted("models") && exportModels(),
  wanted("landing") && drawLanding(),
]);
await browser.close();
if (wanted("habitats")) await drawHabitats();
