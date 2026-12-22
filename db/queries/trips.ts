import "server-only";

import { and, asc, desc, eq, isNotNull, isNull } from "drizzle-orm";

import { db } from "@/db";
import { catches, gear, spots, tripGear, trips, users } from "@/db/schema";

import {
  spotRef,
  visibleCatches,
  visibleSpots,
  visibleTrips,
} from "./visibility";

const spot = { id: spots.id, name: spots.name, isPublic: spots.isPublic };

const catchCount = (viewerId: string) =>
  db.$count(
    catches,
    and(eq(catches.tripId, trips.id), visibleCatches(viewerId)),
  );

export async function getActiveTrip(userId: string) {
  const [trip] = await db
    .select({ id: trips.id, startedAt: trips.startedAt })
    .from(trips)
    .where(and(eq(trips.userId, userId), isNull(trips.endedAt)));
  return trip ?? null;
}

export async function getTrip(viewerId: string, id: string) {
  const [row] = await db
    .select({
      trip: trips,
      user: {
        username: users.username,
        name: users.name,
        avatar: users.avatar,
      },
      spot,
    })
    .from(trips)
    .innerJoin(users, eq(users.id, trips.userId))
    .leftJoin(spots, and(eq(spots.id, trips.spotId), visibleSpots(viewerId)))
    .where(and(eq(trips.id, id), visibleTrips(viewerId)));
  if (!row) return null;

  const { userId, spotId, ...rest } = row.trip;
  return {
    ...rest,
    isMine: userId === viewerId,
    user: row.user,
    spot: spotRef(spotId, row.spot),
    gear: await db
      .select({
        id: gear.id,
        type: gear.type,
        name: gear.name,
        brand: gear.brand,
      })
      .from(tripGear)
      .innerJoin(gear, eq(gear.id, tripGear.gearId))
      .where(eq(tripGear.tripId, id))
      .orderBy(asc(gear.type), asc(gear.name)),
  };
}
export type TripDetail = NonNullable<Awaited<ReturnType<typeof getTrip>>>;

// Finished trips of one angler, newest first.
export async function listTrips(
  viewerId: string,
  ownerId: string,
  { limit = 30, offset = 0 } = {},
) {
  const rows = await db
    .select({
      id: trips.id,
      startedAt: trips.startedAt,
      endedAt: trips.endedAt,
      modality: trips.modality,
      isPublic: trips.isPublic,
      spotId: trips.spotId,
      spot,
      catches: catchCount(viewerId),
    })
    .from(trips)
    .leftJoin(spots, and(eq(spots.id, trips.spotId), visibleSpots(viewerId)))
    .where(
      and(
        eq(trips.userId, ownerId),
        visibleTrips(viewerId),
        isNotNull(trips.endedAt),
      ),
    )
    .orderBy(desc(trips.startedAt), desc(trips.id))
    .limit(limit)
    .offset(offset);
  return rows.map(({ spotId, spot, ...trip }) => ({
    ...trip,
    spot: spotRef(spotId, spot),
  }));
}
export type TripSummary = Awaited<ReturnType<typeof listTrips>>[number];

// What the forms offer to choose from.
export async function getOwnSpots(userId: string) {
  return db
    .select({ id: spots.id, name: spots.name })
    .from(spots)
    .where(eq(spots.userId, userId))
    .orderBy(asc(spots.name));
}

export async function getOwnGear(userId: string) {
  return db
    .select({
      id: gear.id,
      type: gear.type,
      name: gear.name,
      brand: gear.brand,
    })
    .from(gear)
    .where(eq(gear.userId, userId))
    .orderBy(asc(gear.type), asc(gear.name));
}
