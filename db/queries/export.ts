import "server-only";

import { and, eq, sql } from "drizzle-orm";

import { db } from "@/db";
import { catches, gear, spots, tripGear, trips } from "@/db/schema";

import { placeOfCatch } from "./visibility";

// Everything someone has logged, oldest first, to take it somewhere else. Each
// query asks for the rows of that person and no others.

export const getCatchesToExport = (userId: string) =>
  db
    .select({
      caughtAt: catches.caughtAt,
      speciesId: catches.speciesId,
      lengthMm: catches.lengthMm,
      lengthSource: catches.lengthSource,
      weightG: catches.weightG,
      bait: catches.bait,
      released: catches.released,
      isPublic: catches.isPublic,
      spot: spots.name,
      tripStart: trips.startedAt,
    })
    .from(catches)
    .leftJoin(trips, eq(trips.id, catches.tripId))
    .leftJoin(spots, and(eq(spots.id, placeOfCatch), eq(spots.userId, userId)))
    .where(eq(catches.userId, userId))
    .orderBy(catches.caughtAt, catches.id);

export const getTripsToExport = (userId: string) =>
  db
    .select({
      startedAt: trips.startedAt,
      endedAt: trips.endedAt,
      modality: trips.modality,
      notes: trips.notes,
      isPublic: trips.isPublic,
      spot: spots.name,
      gear: sql<string | null>`(
        select string_agg(${gear.name}, ', ' order by ${gear.name})
        from ${tripGear} join ${gear} on ${gear.id} = ${tripGear.gearId}
        where ${tripGear.tripId} = ${trips.id}
      )`,
      catches: db.$count(catches, eq(catches.tripId, trips.id)),
    })
    .from(trips)
    .leftJoin(spots, and(eq(spots.id, trips.spotId), eq(spots.userId, userId)))
    .where(eq(trips.userId, userId))
    .orderBy(trips.startedAt, trips.id);

export const getSpotsToExport = (userId: string) =>
  db
    .select({
      name: spots.name,
      lat: spots.lat,
      lng: spots.lng,
      notes: spots.notes,
      isPublic: spots.isPublic,
    })
    .from(spots)
    .where(eq(spots.userId, userId))
    .orderBy(spots.createdAt, spots.id);
