import "server-only";

import { and, count, eq, ne, sql } from "drizzle-orm";
import type { PgColumn } from "drizzle-orm/pg-core";

import type { SpeciesId } from "@/data/catalog";
import {
  allItems,
  CATCHES_PER_CHEST,
  freeFish,
  prizes,
  WEEKS_PER_CHEST,
  type Belonging,
} from "@/data/rewards";
import { db } from "@/db";
import { catches, rewards, trips } from "@/db/schema";
import { mondayOf, streakOf } from "@/lib/streak";

import { visibleCatches, visibleTrips } from "./visibility";

// The weeks with a trip or a catch, among those the viewer may see. A catch can
// be left out, to know what it changed.
export async function getStreak(
  viewerId: string,
  ownerId: string,
  timeZone: string,
  exceptCatch?: string,
) {
  const week = (column: PgColumn) =>
    sql<string>`to_char(date_trunc('week', ${column} at time zone ${timeZone}), 'YYYY-MM-DD')`;

  const fished = await db
    .select({ week: week(catches.caughtAt) })
    .from(catches)
    .where(
      and(
        eq(catches.userId, ownerId),
        visibleCatches(viewerId),
        exceptCatch ? ne(catches.id, exceptCatch) : undefined,
      ),
    )
    .union(
      db
        .select({ week: week(trips.startedAt) })
        .from(trips)
        .where(and(eq(trips.userId, ownerId), visibleTrips(viewerId))),
    );
  return streakOf(
    fished.map(({ week }) => week),
    mondayOf(new Date(), timeZone),
  );
}

// Your own chests. Private catches count too: nobody has to share anything.
export async function getChests(
  userId: string,
  timeZone: string,
  exceptCatch?: string,
) {
  const streak = await getStreak(userId, userId, timeZone, exceptCatch);
  const [{ caught }] = await db
    .select({ caught: count() })
    .from(catches)
    .where(
      and(
        eq(catches.userId, userId),
        exceptCatch ? ne(catches.id, exceptCatch) : undefined,
      ),
    );
  const opened = await db
    .select({ chest: rewards.chest, item: rewards.item })
    .from(rewards)
    .where(eq(rewards.userId, userId))
    .orderBy(rewards.chest);

  const earned =
    Math.min(1, caught) +
    Math.floor(caught / CATCHES_PER_CHEST) +
    Math.floor(streak.best / WEEKS_PER_CHEST);
  return {
    streak,
    caught,
    owned: opened.map(({ item }) => item),
    // Never more than there are things to win, nor fewer than none after
    // deleting some catches.
    waiting: Math.max(0, Math.min(earned, prizes.length) - opened.length),
  };
}
export type Chests = Awaited<ReturnType<typeof getChests>>;

// What someone can put on: what is for everybody, what they have won and, as a
// picture, the species they have caught.
export async function getBelongings(userId: string): Promise<Belonging[]> {
  const won = await db
    .select({ item: rewards.item })
    .from(rewards)
    .where(eq(rewards.userId, userId));
  const caught = await db
    .selectDistinct({ id: sql<SpeciesId>`${catches.speciesId}` })
    .from(catches)
    .where(eq(catches.userId, userId));
  return [
    ...allItems.filter((item) => !prizes.includes(item)),
    ...won.map(({ item }) => item),
    ...new Set([...freeFish, ...caught.map(({ id }) => id)]),
  ];
}
