import "server-only";

import { and, asc, count, desc, eq, ne, sql } from "drizzle-orm";

import { db } from "@/db";
import { catches, spots, trips, users } from "@/db/schema";

import {
  placeOfCatch,
  visibleCatches,
  visibleSpots,
  visibleTrips,
} from "./visibility";

const MAX_SHARED = 500;

// Everything the map shows: your spots and the public ones of other anglers.
export async function listSpots(viewerId: string) {
  const logged = db
    .select({
      placeId: placeOfCatch.as("place_id"),
      total: count().as("total"),
    })
    .from(catches)
    .leftJoin(trips, and(eq(trips.id, catches.tripId), visibleTrips(viewerId)))
    .where(visibleCatches(viewerId))
    .groupBy(placeOfCatch)
    .as("logged");
  const columns = {
    id: spots.id,
    name: spots.name,
    lat: spots.lat,
    lng: spots.lng,
    notes: spots.notes,
    isPublic: spots.isPublic,
    user: { username: users.username, name: users.name },
    catches: sql`coalesce(${logged.total}, 0)`.mapWith(Number),
  };
  const own = await db
    .select(columns)
    .from(spots)
    .innerJoin(users, eq(users.id, spots.userId))
    .leftJoin(logged, eq(logged.placeId, spots.id))
    .where(eq(spots.userId, viewerId))
    .orderBy(asc(spots.name));
  const shared = await db
    .select(columns)
    .from(spots)
    .innerJoin(users, eq(users.id, spots.userId))
    .leftJoin(logged, eq(logged.placeId, spots.id))
    .where(and(ne(spots.userId, viewerId), visibleSpots(viewerId)))
    .orderBy(desc(spots.createdAt))
    .limit(MAX_SHARED);

  return [
    ...own.map((spot) => ({ ...spot, isMine: true })),
    ...shared.map((spot) => ({ ...spot, isMine: false })),
  ];
}
export type SpotOnMap = Awaited<ReturnType<typeof listSpots>>[number];

// What the forms offer to choose from.
export async function getOwnSpots(userId: string) {
  return db
    .select({ id: spots.id, name: spots.name })
    .from(spots)
    .where(eq(spots.userId, userId))
    .orderBy(asc(spots.name));
}
