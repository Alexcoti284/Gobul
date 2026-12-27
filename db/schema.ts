import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  doublePrecision,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

import { locales } from "../config/site";
import { gearTypes, lengthSources, modalities } from "../data/catalog";
import type { Banner, Frame, Hat, Item, Skin } from "../data/rewards";
import type { Title } from "../data/titles";

// Only identifiers are stored; their names live in messages/*.json.
export const localeEnum = pgEnum("locale", locales);
export const modalityEnum = pgEnum("modality", modalities);
export const gearTypeEnum = pgEnum("gear_type", gearTypes);
export const lengthSourceEnum = pgEnum("length_source", lengthSources);

const id = () => uuid().primaryKey().defaultRandom();
const createdAt = () =>
  timestamp({ withTimezone: true }).notNull().defaultNow();
const userId = () =>
  uuid()
    .notNull()
    .references(() => users.id, { onDelete: "cascade" });

export const users = pgTable("users", {
  id: id(),
  email: text().notNull().unique(), // always lowercase
  username: text().notNull().unique(), // always lowercase
  name: text().notNull(),
  passwordHash: text().notNull(),
  bio: text(),
  area: text(),
  avatar: text(), // a photo of their own or one of the drawings
  frame: text().$type<Frame>().notNull().default("plain"),
  banner: text().$type<Banner>().notNull().default("calm"),
  title: text().$type<Title>(),
  hat: text().$type<Hat>().notNull().default("felt"),
  skin: text().$type<Skin>().notNull().default("river"),
  locale: localeEnum().notNull(),
  createdAt: createdAt(),
});

export const authSessions = pgTable(
  "auth_sessions",
  {
    id: text().primaryKey(), // SHA-256 of the cookie token, never the token
    userId: userId(),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    createdAt: createdAt(),
  },
  (t) => [index().on(t.userId)],
);

export const rateLimits = pgTable("rate_limits", {
  key: text().primaryKey(), // SHA-256, so no emails or IPs are kept
  hits: integer().notNull(),
  resetAt: timestamp({ withTimezone: true }).notNull(),
});

export const spots = pgTable(
  "spots",
  {
    id: id(),
    userId: userId(),
    name: text().notNull(),
    lat: doublePrecision().notNull(),
    lng: doublePrecision().notNull(),
    notes: text(),
    isPublic: boolean().notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [
    index().on(t.userId),
    check("spots_lat_range", sql`${t.lat} between -90 and 90`),
    check("spots_lng_range", sql`${t.lng} between -180 and 180`),
  ],
);

export const gear = pgTable(
  "gear",
  {
    id: id(),
    userId: userId(),
    type: gearTypeEnum().notNull(),
    name: text().notNull(),
    brand: text(),
    notes: text(),
    createdAt: createdAt(),
  },
  (t) => [index().on(t.userId)],
);

// A fishing outing. Called "trip" in code because "session" is the login one.
export const trips = pgTable(
  "trips",
  {
    id: id(),
    userId: userId(),
    startedAt: timestamp({ withTimezone: true }).notNull(),
    endedAt: timestamp({ withTimezone: true }), // null while it is in progress
    spotId: uuid().references(() => spots.id, { onDelete: "set null" }),
    modality: modalityEnum(),
    notes: text(),
    isPublic: boolean().notNull().default(true),
    createdAt: createdAt(),
  },
  (t) => [
    index().on(t.userId, t.startedAt),
    uniqueIndex("trips_one_active_per_user")
      .on(t.userId)
      .where(sql`${t.endedAt} is null`),
    check("trips_end_after_start", sql`${t.endedAt} > ${t.startedAt}`),
  ],
);

export const tripGear = pgTable(
  "trip_gear",
  {
    tripId: uuid()
      .notNull()
      .references(() => trips.id, { onDelete: "cascade" }),
    gearId: uuid()
      .notNull()
      .references(() => gear.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.tripId, t.gearId] }), index().on(t.gearId)],
);

// Every optional field stays null when the angler did not log it. The checks
// make it impossible to store "unknown" as 0.
export const catches = pgTable(
  "catches",
  {
    id: id(),
    userId: userId(),
    tripId: uuid().references(() => trips.id, { onDelete: "set null" }),
    speciesId: text().notNull(),
    caughtAt: timestamp({ withTimezone: true }).notNull(),
    lengthMm: integer(),
    lengthSource: lengthSourceEnum(),
    weightG: integer(),
    bait: text(),
    spotId: uuid().references(() => spots.id, { onDelete: "set null" }),
    released: boolean(),
    photo: text(),
    isPublic: boolean().notNull().default(true),
    createdAt: createdAt(),
  },
  (t) => [
    index().on(t.userId, t.caughtAt),
    index().on(t.tripId),
    index().on(t.spotId),
    index().on(t.photo),
    index("catches_public_by_date")
      .on(t.caughtAt)
      .where(sql`${t.isPublic}`),
    check("catches_length_positive", sql`${t.lengthMm} > 0`),
    check("catches_weight_positive", sql`${t.weightG} > 0`),
    check(
      "catches_length_has_source",
      sql`(${t.lengthMm} is null) = (${t.lengthSource} is null)`,
    ),
  ],
);

export const follows = pgTable(
  "follows",
  {
    followerId: userId(),
    followeeId: userId(),
    createdAt: createdAt(),
  },
  (t) => [
    primaryKey({ columns: [t.followerId, t.followeeId] }),
    index().on(t.followeeId),
    check("follows_not_self", sql`${t.followerId} <> ${t.followeeId}`),
  ],
);

// Likes and comments belong to exactly one catch or one trip.
export const likes = pgTable(
  "likes",
  {
    id: id(),
    userId: userId(),
    catchId: uuid().references(() => catches.id, { onDelete: "cascade" }),
    tripId: uuid().references(() => trips.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (t) => [
    uniqueIndex().on(t.catchId, t.userId),
    uniqueIndex().on(t.tripId, t.userId),
    check("likes_one_target", sql`num_nonnulls(${t.catchId}, ${t.tripId}) = 1`),
  ],
);

export const comments = pgTable(
  "comments",
  {
    id: id(),
    userId: userId(),
    catchId: uuid().references(() => catches.id, { onDelete: "cascade" }),
    tripId: uuid().references(() => trips.id, { onDelete: "cascade" }),
    body: text().notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    index().on(t.catchId, t.createdAt),
    index().on(t.tripId, t.createdAt),
    check(
      "comments_one_target",
      sql`num_nonnulls(${t.catchId}, ${t.tripId}) = 1`,
    ),
  ],
);

// What came out of each chest. How many someone has earned is worked out from
// their catches and their streak, so only the ones already open are kept.
export const rewards = pgTable(
  "rewards",
  {
    userId: userId(),
    chest: integer().notNull(), // 1 for the first one that was opened, and so on
    item: text().$type<Item>().notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.chest] }),
    uniqueIndex().on(t.userId, t.item),
  ],
);

export type User = typeof users.$inferSelect;
export type Spot = typeof spots.$inferSelect;
export type Gear = typeof gear.$inferSelect;
