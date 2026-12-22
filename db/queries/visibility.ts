import "server-only";

import { and, eq, isNotNull, or, sql } from "drizzle-orm";

import { catches, spots, trips } from "@/db/schema";

// The privacy rule of the whole app: yours or public. Every query that reads
// catches, spots or trips for a page goes through here, so private rows never
// leave the database for anyone else.
export const visibleCatches = (viewerId: string) =>
  or(eq(catches.userId, viewerId), eq(catches.isPublic, true))!;

export const visibleSpots = (viewerId: string) =>
  or(eq(spots.userId, viewerId), eq(spots.isPublic, true))!;

// A trip in progress would tell where someone is right now.
export const visibleTrips = (viewerId: string) =>
  or(
    eq(trips.userId, viewerId),
    and(eq(trips.isPublic, true), isNotNull(trips.endedAt)),
  )!;

// Where a catch happened: its own spot or, if it has none, that of its trip.
// Join the trip with visibleTrips(), so that others do not learn from a catch
// the place of a private trip or of one in progress.
export const placeOfCatch = sql<
  string | null
>`coalesce(${catches.spotId}, ${trips.spotId})`;

type VisibleSpot = { id: string; name: string; isPublic: boolean };

// What others get of a private spot: that there is one, and nothing else.
export type SpotRef = VisibleSpot | "hidden" | null;

export const spotRef = (
  spotId: string | null,
  spot: VisibleSpot | null,
): SpotRef => spot ?? (spotId ? "hidden" : null);
