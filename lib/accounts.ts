import "server-only";

import { randomUUID } from "node:crypto";
import { and, eq, isNotNull } from "drizzle-orm";

import type { Locale } from "@/config/site";
import { db } from "@/db";
import { catches, users } from "@/db/schema";

import { AppError } from "./errors";
import { hashPassword, verifyPassword } from "./password";
import { deletePhoto, uploadPhoto } from "./photos";
import { clearLimit, isOverLimit } from "./rate-limit";
import { loginSchema, profileSchema, registerSchema } from "./validation";

export async function register(input: unknown, locale: Locale, ip: string) {
  const { username, email, password } = registerSchema.parse(input);
  if (await isOverLimit(`register:${ip}`, 10, 60)) {
    throw new AppError("tooManyAttempts");
  }

  try {
    const [user] = await db
      .insert(users)
      .values({
        username: username.toLowerCase(),
        name: username,
        email,
        passwordHash: await hashPassword(password),
        locale,
      })
      .returning({ id: users.id });
    return user.id;
  } catch (error) {
    const { constraint } = (error as { cause?: { constraint?: string } })
      .cause ?? { constraint: undefined };
    if (constraint === "users_email_unique") {
      throw new AppError("emailTaken", "email");
    }
    if (constraint === "users_username_unique") {
      throw new AppError("usernameTaken", "username");
    }
    throw error;
  }
}

// Unknown emails are checked against this, so they take as long as known ones.
const decoyHash = hashPassword(randomUUID());

export async function checkLogin(input: unknown, ip: string) {
  const { email, password } = loginSchema.parse(input);

  const limits: [string, number][] = [
    [`login:${email}:${ip}`, 5],
    [`login:${ip}`, 30],
    [`login:${email}`, 50],
  ];
  for (const [key, limit] of limits) {
    if (await isOverLimit(key, limit, 15)) {
      throw new AppError("tooManyAttempts");
    }
  }

  const [user] = await db.select().from(users).where(eq(users.email, email));
  const valid = await verifyPassword(
    password,
    user?.passwordHash ?? (await decoyHash),
  );
  if (!user || !valid) throw new AppError("badCredentials");

  await clearLimit(limits[0][0]);
  return user.id;
}

export async function updateProfile(
  user: { id: string; avatar: string | null },
  input: unknown,
  photo: File | "remove" | null,
) {
  const profile = profileSchema.parse(input);
  const avatar =
    photo === "remove"
      ? null
      : photo
        ? await uploadPhoto(user.id, photo)
        : user.avatar;

  await db
    .update(users)
    .set({ ...profile, avatar })
    .where(eq(users.id, user.id));
  if (avatar !== user.avatar) await deletePhoto(user.avatar);
}

export async function deleteAccount(userId: string, password: string) {
  if (await isOverLimit(`delete:${userId}`, 5, 15)) {
    throw new AppError("tooManyAttempts");
  }
  const [user] = await db.select().from(users).where(eq(users.id, userId));
  if (!(await verifyPassword(password, user.passwordHash))) {
    throw new AppError("wrongPassword", "password");
  }

  const photos = await db
    .select({ id: catches.photo })
    .from(catches)
    .where(and(eq(catches.userId, userId), isNotNull(catches.photo)));

  // Everything else goes with the user through "on delete cascade".
  await db.delete(users).where(eq(users.id, userId));
  await Promise.all(
    [user.avatar, ...photos.map(({ id }) => id)].map(deletePhoto),
  );
}
