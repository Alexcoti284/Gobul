import { z } from "zod";

import {
  gearTypes,
  lengthSources,
  modalities,
  speciesIds,
} from "@/data/catalog";
import { allItems } from "@/data/rewards";
import { titleIds } from "@/data/titles";

import { parseDecimal } from "./decimal";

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

const newPassword = z
  .string("required")
  .min(8, "passwordShort")
  .max(128, "tooLong");

export const registerSchema = z.object({
  username: z
    .string("required")
    .trim()
    .regex(/^[A-Za-z0-9_]{3,20}$/, "usernameInvalid"),
  email,
  password: newPassword,
});

export const loginSchema = z.object({
  email,
  password: z.string("required").min(1, "required").max(128, "tooLong"),
});

export const changePasswordSchema = z.object({
  current: z.string("required").min(1, "required").max(128, "tooLong"),
  password: newPassword,
});

export const profileSchema = z.object({
  name: requiredText(40),
  bio: optionalText(280),
  area: optionalText(60),
});

// For the ids that come in the address.
export const isId = (value: unknown): value is string =>
  z.guid().safeParse(value).success;

const optionalId = z
  .string()
  .nullish()
  .transform((id) => id || null)
  .pipe(z.guid("notFound").nullable());

// Forms send every date in UTC. Five minutes of margin for clocks that run fast.
const pastDate = z.iso
  .datetime("dateInvalid")
  .transform((text) => new Date(text))
  .refine(
    (date) =>
      date.getFullYear() >= 1950 && date.getTime() < Date.now() + 5 * 60_000,
    "dateInvalid",
  );

// Turns what the angler typed, in cm or kg, into whole mm or g. Zero is not a
// measurement: leaving the field empty is how you say you don't know.
const measurement = (perUnit: number, max: number, message: string) =>
  z
    .string()
    .nullish()
    .transform((text, ctx) => {
      if (!text?.trim()) return null;
      const value = Math.round(parseDecimal(text) * perUnit);
      if (value >= 1 && value <= max) return value;
      ctx.addIssue({ code: "custom", message });
      return z.NEVER;
    });

const isPublic = z.string().transform((value) => value === "on");

export const catchSchema = z.object({
  speciesId: z.enum(speciesIds, "speciesRequired"),
  caughtAt: pastDate,
  length: measurement(10, 5_000, "lengthInvalid"),
  lengthSource: z.enum(lengthSources).catch("manual"),
  weight: measurement(1_000, 1_000_000, "weightInvalid"),
  bait: optionalText(80),
  tripId: optionalId,
  spotId: optionalId,
  released: z
    .enum(["", "yes", "no"])
    .nullish()
    .transform((value) => (value ? value === "yes" : null)),
  isPublic,
});

export const newCatchSchema = catchSchema.extend({
  // Made by the phone, so that sending the same catch twice saves it once.
  id: z.string().regex(/^[0-9a-f]{32}$/),
});

export const tripSchema = z.object({
  spotId: optionalId,
  modality: z
    .enum(["", ...modalities])
    .nullish()
    .transform((value) => value || null),
  gearIds: z.array(z.guid("notFound")).max(30, "tooLong"),
  notes: optionalText(1_000),
  isPublic,
});

// They come from the centre of the map, never typed by hand.
const coordinate = (limit: number) =>
  z
    .string("unexpected")
    .min(1, "unexpected")
    .transform(Number)
    .refine((value) => Math.abs(value) <= limit, "unexpected");

export const spotSchema = z.object({
  name: requiredText(60),
  lat: coordinate(90),
  lng: coordinate(180),
  notes: optionalText(500),
  isPublic,
});

export const gearSchema = z.object({
  type: z.enum(gearTypes, "required"),
  name: requiredText(60),
  brand: optionalText(40),
  notes: optionalText(300),
});

export const targetSchema = z.object({
  type: z.enum(["catch", "trip"], "notFound"),
  id: z.guid("notFound"),
});

export const itemSchema = z.enum([...allItems, ...speciesIds], "notFound");

export const titleSchema = z.enum(titleIds, "notFound").nullable();

export const commentSchema = z.object({ body: requiredText(500) });

export const startedAtSchema = z.object({ startedAt: pastDate });

const wholeNumber = (max: number) =>
  z.coerce
    .number("durationInvalid")
    .int("durationInvalid")
    .min(0)
    .max(max, "durationInvalid");

// In minutes.
export const durationSchema = z
  .object({ hours: wholeNumber(72), minutes: wholeNumber(59) })
  .transform(({ hours, minutes }) => hours * 60 + minutes)
  .refine((total) => total > 0, { error: "durationInvalid", path: ["hours"] });
