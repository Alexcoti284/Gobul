import { z } from "zod";

// Messages are keys of "errors" in messages/*.json, so forms can translate them.

const requiredText = (max: number) =>
  z.string("required").trim().min(1, "required").max(max, "tooLong");

// An empty field means "not logged" and is stored as null.
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, "tooLong")
    .nullish()
    .transform((text) => text || null);

const email = z
  .string("required")
  .trim()
  .toLowerCase()
  .max(254, "tooLong")
  .pipe(z.email("emailInvalid"));

export const registerSchema = z.object({
  username: z
    .string("required")
    .trim()
    .regex(/^[A-Za-z0-9_]{3,20}$/, "usernameInvalid"),
  email,
  password: z.string("required").min(8, "passwordShort").max(128, "tooLong"),
});

export const loginSchema = z.object({
  email,
  password: z.string("required").min(1, "required").max(128, "tooLong"),
});

export const profileSchema = z.object({
  name: requiredText(40),
  bio: optionalText(280),
  area: optionalText(60),
});
