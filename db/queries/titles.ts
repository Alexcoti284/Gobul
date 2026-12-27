import "server-only";

import {
  and,
  count,
  countDistinct,
  eq,
  isNotNull,
  ne,
  sql,
  type SQL,
} from "drizzle-orm";

import { habitatOf, speciesIds, type Habitat } from "@/data/catalog";
import { titleIds, titles, type Title } from "@/data/titles";
import { db } from "@/db";
import { catches, comments, spots, trips } from "@/db/schema";

import { getStreak } from "./rewards";

/** How far someone is from each title, in what it asks for. Private things count
 *  too: a title says nothing about where or what. */
export async function getFeats(
  userId: string,
  timeZone: string,
  exceptCatch?: string,
): Promise<Record<Title, number>> {
  const those = (isOne: SQL) =>
    sql<number>`count(*) filter (where ${isOne})`.mapWith(Number);
  const speciesFrom = (habitat: Habitat) =>
    sql<number>`count(distinct ${catches.speciesId}) filter (where ${catches.speciesId} in ${speciesIds.filter((id) => habitatOf(id) === habitat)})`.mapWith(
      Number,
    );
  const hour = sql`extract(hour from ${catches.caughtAt} at time zone ${timeZone})`;

  const [caught] = await db
    .select({
      catches: count(),
      species: countDistinct(catches.speciesId),
      sea: speciesFrom("sea"),
      fresh: speciesFrom("fresh"),
      released: those(sql`${catches.released}`),
      big: those(sql`${catches.lengthMm} >= 1000`),
      measured: those(sql`${catches.lengthSource} = 'photo'`),
      atDawn: those(sql`${hour} between 5 and 7`),
      atNight: those(sql`${hour} >= 21 or ${hour} < 5`),
    })
    .from(catches)
    .where(
      and(
        eq(catches.userId, userId),
        exceptCatch ? ne(catches.id, exceptCatch) : undefined,
      ),
    );
  const { best } = await getStreak(userId, userId, timeZone, exceptCatch);

  return {
    deckhand: caught.catches,
    aboard: await db.$count(
      trips,
      and(eq(trips.userId, userId), isNotNull(trips.endedAt)),
    ),
    oldsalt: caught.sea,
    riversoul: caught.fresh,
    fieldguide: caught.species,
    wholebook: caught.species,
    gentlehands: caught.released,
    bigfish: caught.big,
    truemeasure: caught.measured,
    firstlight: caught.atDawn,
    nightowl: caught.atNight,
    steadytide: best,
    coast: await db.$count(spots, eq(spots.userId, userId)),
    company: await db.$count(comments, eq(comments.userId, userId)),
  };
}
export type Feats = Awaited<ReturnType<typeof getFeats>>;

export const earnedTitles = (feats: Feats) =>
  titleIds.filter((title) => feats[title] >= titles[title]);
