import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

// OWASP's recommended scrypt settings that fit in 16 MB per login. It ships
// with Node, so there is no native module to build for ARM64.
const N = 2 ** 14;
const r = 8;
const p = 5;

const derive = (password: string, salt: Buffer) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(password.normalize("NFKC"), salt, 32, { N, r, p }, (error, key) =>
      error ? reject(error) : resolve(key),
    ),
  );

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const key = await derive(password, salt);
  return `${salt.toString("base64")}:${key.toString("base64")}`;
}

export async function verifyPassword(password: string, stored: string) {
  const [salt, key] = stored
    .split(":")
    .map((part) => Buffer.from(part, "base64"));
  return timingSafeEqual(await derive(password, salt), key);
}
