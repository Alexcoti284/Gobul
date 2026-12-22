// Renders the favicon and PWA icons from design/logo. Run it after editing the
// SVGs; the results are committed.
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const png = async (file: string, size: number) =>
  sharp(await readFile(`design/logo/${file}`), { density: 300 })
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toBuffer();

// An .ico is a small directory followed by the PNG files.
function ico(images: { size: number; data: Buffer }[]) {
  const header = Buffer.alloc(6 + images.length * 16);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, data }, i) => {
    const entry = 6 + i * 16;
    header.writeUInt8(size, entry);
    header.writeUInt8(size, entry + 1);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(data.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...images.map((image) => image.data)]);
}

await mkdir("public/icons", { recursive: true });
await copyFile("design/logo/favicon.svg", "app/icon.svg");
await writeFile("app/apple-icon.png", await png("icono.svg", 180));
await writeFile("public/icons/icon-192.png", await png("icono.svg", 192));
await writeFile("public/icons/icon-512.png", await png("icono.svg", 512));
await writeFile(
  "public/icons/maskable-512.png",
  await png("icono-maskable.svg", 512),
);
await writeFile(
  "app/favicon.ico",
  ico(
    await Promise.all(
      [16, 32, 48].map(async (size) => ({
        size,
        data: await png("favicon.svg", size),
      })),
    ),
  ),
);
