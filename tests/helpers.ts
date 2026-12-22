import { randomBytes } from "node:crypto";
import sharp from "sharp";

import { db } from "@/db";
import { gear, spots, users } from "@/db/schema";
import { AppError } from "@/lib/errors";
import { createCatch } from "@/lib/catches";
import { hashPassword } from "@/lib/password";

export const PASSWORD = "a-good-password";

// Hashing is slow on purpose, so all the users of a file share the same one.
const passwordHash = hashPassword(PASSWORD);

export const random = () => randomBytes(5).toString("hex");

// Every test makes its own users, so files can run at the same time.
export async function newUser() {
  const username = `user_${random()}`;
  const [user] = await db
    .insert(users)
    .values({
      username,
      name: username,
      email: `${username}@example.com`,
      passwordHash: await passwordHash,
      locale: "es",
    })
    .returning();
  return user;
}

export async function errorCode(promise: Promise<unknown>) {
  const error = await promise.then(
    () => null,
    (error: unknown) => error,
  );
  return error instanceof AppError ? error.code : error;
}

// A phone photo: rotated and with GPS coordinates in its EXIF data.
export async function photoWithGps() {
  const image = await sharp({
    create: { width: 1200, height: 800, channels: 3, background: "#2fc6bc" },
  })
    .jpeg()
    .withExif({
      IFD0: { Make: "Phone" },
      IFD3: {
        GPSLatitudeRef: "N",
        GPSLatitude: "41/1 22/1 0/1",
        GPSLongitudeRef: "E",
        GPSLongitude: "2/1 11/1 0/1",
      },
    })
    .withMetadata({ orientation: 6 })
    .toBuffer();
  return new File([new Uint8Array(image)], "photo.jpg", { type: "image/jpeg" });
}

const HOUR = 3_600_000;
export const hoursAgo = (hours: number) => new Date(Date.now() - hours * HOUR);

// What the guided log sends when only the species is given.
export const catchInput = (fields: Record<string, string> = {}) => ({
  id: randomBytes(16).toString("hex"),
  speciesId: "dicentrarchus-labrax",
  caughtAt: hoursAgo(1).toISOString(),
  length: "",
  lengthSource: "manual",
  weight: "",
  bait: "",
  spotId: "",
  released: "",
  isPublic: "on",
  ...fields,
});

export const newCatch = async (
  userId: string,
  fields?: Record<string, string>,
) => (await createCatch(userId, catchInput(fields), null)).id;

export async function newSpot(userId: string, isPublic = false) {
  const [spot] = await db
    .insert(spots)
    .values({
      userId,
      name: `Secret rock ${random()}`,
      // All different, so that a leak can be told apart from other spots.
      lat: 40 + Math.random(),
      lng: 1 + Math.random(),
      notes: `Behind the lighthouse ${random()}`,
      isPublic,
    })
    .returning();
  return spot;
}

export async function newGear(userId: string) {
  const [item] = await db
    .insert(gear)
    .values({ userId, type: "rod", name: "Old faithful" })
    .returning();
  return item;
}

export const tripInput = (fields: Record<string, unknown> = {}) => ({
  spotId: "",
  modality: "",
  gearIds: [],
  notes: "",
  isPublic: "on",
  ...fields,
});
