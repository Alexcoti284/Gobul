import { randomBytes } from "node:crypto";
import sharp from "sharp";

import { register } from "@/lib/accounts";
import { AppError } from "@/lib/action";

export const PASSWORD = "a-good-password";

const random = () => randomBytes(5).toString("hex");

// Every test makes its own users, so files can run at the same time.
export async function newUser() {
  const username = `user_${random()}`;
  const id = await register(
    { username, email: `${username}@example.com`, password: PASSWORD },
    "es",
    random(),
  );
  return { id, username, email: `${username}@example.com`, avatar: null };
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
