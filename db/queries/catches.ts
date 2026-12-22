import "server-only";

import { and, count, desc, eq, isNotNull, max, sql } from "drizzle-orm";

import { db } from "@/db";
import { catches, gear, spots, trips, users } from "@/db/schema";
import type { SpeciesId } from "@/data/catalog";

import {
  placeOfCatch,
  spotRef,
  visibleCatches,
  visibleSpots,
  visibleTrips,
} from "./visibility";

const author = {
  username: users.username,
  name: users.name,
  avatar: users.avatar,
};
const spot = { id: spots.id, name: spots.name, isPublic: spots.isPublic };

export async function getCatch(viewerId: string, id: string) {
  const [row] = await db
    .select({
      catch: catches,
      user: author,
      placeId: placeOfCatch,
      spot,
      trip: {
        id: trips.id,
        startedAt: trips.startedAt,
        hasSpot: sql<boolean>`${trips.spotId} is not null`,
      },
    })
    .from(catches)
    .innerJoin(users, eq(users.id, catches.userId))
    // A private spot or trip simply does not join for other people.
    .leftJoin(trips, and(eq(trips.id, catches.tripId), visibleTrips(viewerId)))
    .leftJoin(spots, and(eq(spots.id, placeOfCatch), visibleSpots(viewerId)))
    .where(and(eq(catches.id, id), visibleCatches(viewerId)));
  if (!row) return null;

  const { userId, spotId, tripId: _, speciesId, ...rest } = row.catch;
  return {
    ...rest,
    speciesId: speciesId as SpeciesId,
    isMine: userId === viewerId,
    user: row.user,
    spot: spotRef(row.placeId, row.spot),
    hasOwnSpot: spotId !== null,
    trip: row.trip,
  };
}
export type CatchDetail = NonNullable<Awaited<ReturnType<typeof getCatch>>>;

export const catchSummary = {
  id: catches.id,
  speciesId: sql<SpeciesId>`${catches.speciesId}`,
  caughtAt: catches.caughtAt,
  lengthMm: catches.lengthMm,
  lengthSource: catches.lengthSource,
  weightG: catches.weightG,
  photo: catches.photo,
  isPublic: catches.isPublic,
};

type CatchFilter = { ownerId?: string; speciesId?: SpeciesId; tripId?: string };

// The short version for lists, newest first.
export async function listCatches(
  viewerId: string,
  { ownerId, speciesId, tripId }: CatchFilter,
  { limit = 60, offset = 0 } = {},
) {
  return db
    .select(catchSummary)
    .from(catches)
    .where(
      and(
        visibleCatches(viewerId),
        ownerId ? eq(catches.userId, ownerId) : undefined,
        speciesId ? eq(catches.speciesId, speciesId) : undefined,
        tripId ? eq(catches.tripId, tripId) : undefined,
      ),
    )
    .orderBy(desc(catches.caughtAt), desc(catches.id))
    .limit(limit)
    .offset(offset);
}
export type CatchSummary = Awaited<ReturnType<typeof listCatches>>[number];

// What the guided log offers first: the angler's usual species and baits.
export async function getUsualChoices(userId: string) {
  const species = await db
    .select({ id: sql<SpeciesId>`${catches.speciesId}`, count: count() })
    .from(catches)
    .where(eq(catches.userId, userId))
    .groupBy(catches.speciesId);

  const baits = await db
    .select({ name: catches.bait })
    .from(catches)
    .where(and(eq(catches.userId, userId), isNotNull(catches.bait)))
    .groupBy(catches.bait)
    .orderBy(desc(max(catches.caughtAt)))
    .limit(6);
  const lures = await db
    .select({ name: gear.name })
    .from(gear)
    .where(and(eq(gear.userId, userId), eq(gear.type, "lure")))
    .orderBy(desc(gear.createdAt))
    .limit(6);

  return {
    counts: Object.fromEntries(
      species.map(({ id, count }) => [id, count]),
    ) as Partial<Record<SpeciesId, number>>,
    baits: [...new Set([...baits, ...lures].map(({ name }) => name!))],
  };
}
