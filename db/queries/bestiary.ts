import "server-only";

import {
  and,
  asc,
  avg,
  count,
  desc,
  eq,
  isNotNull,
  max,
  min,
  sql,
} from "drizzle-orm";

import type { SpeciesId } from "@/data/catalog";
import { db } from "@/db";
import { catches, spots, trips } from "@/db/schema";

import {
  placeOfCatch,
  visibleCatches,
  visibleSpots,
  visibleTrips,
} from "./visibility";

// Everything here is counted over the catches the viewer may see: all of them
// in your own bestiary, only the public ones in someone else's.
const seenBy = (viewerId: string, ownerId: string) =>
  and(eq(catches.userId, ownerId), visibleCatches(viewerId));

export type SpeciesCounts = Partial<Record<SpeciesId, number>>;

export async function getSpeciesCounts(
  viewerId: string,
  ownerId: string,
): Promise<SpeciesCounts> {
  const rows = await db
    .select({ id: catches.speciesId, count: count() })
    .from(catches)
    .where(seenBy(viewerId, ownerId))
    .groupBy(catches.speciesId);
  return Object.fromEntries(rows.map(({ id, count }) => [id, count]));
}

export type SpeciesEntry = {
  count: number;
  first: Date;
  last: Date;
  longest: number | null;
  heaviest: number | null;
  places: string[]; // the usual ones first
};
export type BestiaryEntries = Partial<Record<SpeciesId, SpeciesEntry>>;

const PLACES = 3;

// What the box of the bestiary says of each species caught.
export async function getBestiary(
  viewerId: string,
  ownerId: string,
): Promise<BestiaryEntries> {
  const rows = await db
    .select({
      id: catches.speciesId,
      count: count(),
      first: min(catches.caughtAt),
      last: max(catches.caughtAt),
      longest: max(catches.lengthMm),
      heaviest: max(catches.weightG),
    })
    .from(catches)
    .where(seenBy(viewerId, ownerId))
    .groupBy(catches.speciesId);

  // As everywhere, a private spot or trip simply does not join for others.
  const places = await db
    .select({ id: catches.speciesId, name: spots.name })
    .from(catches)
    .leftJoin(trips, and(eq(trips.id, catches.tripId), visibleTrips(viewerId)))
    .innerJoin(spots, and(eq(spots.id, placeOfCatch), visibleSpots(viewerId)))
    .where(seenBy(viewerId, ownerId))
    .groupBy(catches.speciesId, spots.id)
    .orderBy(desc(count()), asc(spots.name));

  return Object.fromEntries(
    rows.map(({ id, first, last, ...row }) => [
      id,
      {
        ...row,
        first: first!,
        last: last!,
        places: places
          .filter((place) => place.id === id)
          .slice(0, PLACES)
          .map(({ name }) => name),
      },
    ]),
  );
}

// SQL aggregates skip nulls, so what was not logged never counts as a zero.
export async function getSpeciesSummary(
  viewerId: string,
  ownerId: string,
  speciesId: SpeciesId,
) {
  const where = and(
    seenBy(viewerId, ownerId),
    eq(catches.speciesId, speciesId),
  );
  const [totals] = await db
    .select({
      count: count(),
      first: min(catches.caughtAt),
      last: max(catches.caughtAt),
      measured: count(catches.lengthMm),
      averageLength: avg(catches.lengthMm).mapWith(Number),
      weighed: count(catches.weightG),
      averageWeight: avg(catches.weightG).mapWith(Number),
    })
    .from(catches)
    .where(where);

  const record = async (
    column: typeof catches.lengthMm | typeof catches.weightG,
  ) => {
    const [best] = await db
      .select({
        catchId: catches.id,
        value: sql<number>`${column}`,
        source: catches.lengthSource,
      })
      .from(catches)
      .where(and(where, isNotNull(column)))
      .orderBy(desc(column), asc(catches.caughtAt))
      .limit(1);
    return best ?? null;
  };

  return {
    ...totals,
    longest: await record(catches.lengthMm),
    heaviest: await record(catches.weightG),
  };
}
