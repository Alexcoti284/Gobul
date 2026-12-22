import "server-only";

import { and, asc, desc, eq, ne } from "drizzle-orm";

import { db } from "@/db";
import { catches, spots, users } from "@/db/schema";

import { visibleCatches, visibleSpots } from "./visibility";

const MAX_SHARED = 500;

// Everything the map shows: your spots and the public ones of other anglers.
export async function listSpots(viewerId: string) {
  const columns = {
    id: spots.id,
    name: spots.name,
    lat: spots.lat,
    lng: spots.lng,
    notes: spots.notes,
    isPublic: spots.isPublic,
    user: { username: users.username, name: users.name },
    catches: db.$count(
      catches,
      and(eq(catches.spotId, spots.id), visibleCatches(viewerId)),
    ),
  };
  const own = await db
    .select(columns)
    .from(spots)
    .innerJoin(users, eq(users.id, spots.userId))
    .where(eq(spots.userId, viewerId))
    .orderBy(asc(spots.name));
  const shared = await db
    .select(columns)
    .from(spots)
    .innerJoin(users, eq(users.id, spots.userId))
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
