import "server-only";

import { randomUUID } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

import { AppError } from "./errors";

// The server is small and shared: one image at a time, nothing kept in memory.
sharp.concurrency(1);
sharp.cache(false);

const MAX_BYTES = 8 * 1024 * 1024;
const FORMATS = ["jpeg", "png", "webp"];
const sizes = { large: 1600, small: 480 };
export type PhotoSize = keyof typeof sizes;

const uploadDir = process.env.UPLOAD_DIR ?? ".data/uploads";

const filePath = (id: string, size: string) =>
  path.join(/* turbopackIgnore: true */ uploadDir, `${id}-${size}.webp`);

// Decodes and re-encodes the photo. That proves it is an image, whatever its
// name says, and leaves out all EXIF data, GPS included.
export async function savePhoto(file: File) {
  if (file.size > MAX_BYTES) throw new AppError("photoSize", "photo");

  const input = Buffer.from(await file.arrayBuffer());
  const open = () => sharp(input, { limitInputPixels: 50_000_000 });
  const versions: [size: string, webp: Buffer][] = [];

  try {
    const { format } = await open().metadata();
    if (!FORMATS.includes(format)) throw new Error(`Unsupported: ${format}`);

    for (const [size, pixels] of Object.entries(sizes)) {
      const webp = await open()
        .autoOrient() // the rotation lives in the EXIF data we are dropping
        .resize(pixels, pixels, { fit: "inside", withoutEnlargement: true })
        .webp({ quality: 80 })
        .toBuffer();
      versions.push([size, webp]);
    }
  } catch {
    throw new AppError("photoType", "photo");
  }

  const id = randomUUID();
  await mkdir(uploadDir, { recursive: true });
  for (const [size, webp] of versions)
    await writeFile(filePath(id, size), webp);
  return id;
}

export const readPhoto = (id: string, size: PhotoSize) =>
  readFile(filePath(id, size));

export async function deletePhoto(id: string | null) {
  if (!id) return;
  await Promise.all(
    Object.keys(sizes).map((size) => rm(filePath(id, size), { force: true })),
  );
}
