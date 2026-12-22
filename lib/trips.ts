import "server-only";

import { and, eq, isNull } from "drizzle-orm";

import { db } from "@/db";
import { gear, spots, tripGear, trips } from "@/db/schema";

import { AppError } from "./action";
import { requireOwn } from "./ownership";
import { durationSchema, startedAtSchema, tripSchema } from "./validation";

function endOf(startedAt: Date, input: unknown) {
  const end = new Date(
    startedAt.getTime() + durationSchema.parse(input) * 60_000,
  );
  if (end.getTime() > Date.now() + 5 * 60_000) {
    throw new AppError("durationInvalid", "hours");
  }
  return end;
}

async function saveTrip(
  userId: string,
  input: unknown,
  times: { startedAt?: Date; endedAt?: Date | null },
  id?: string,
) {
  const { gearIds, ...data } = tripSchema.parse(input);
  await requireOwn(userId, spots, [data.spotId]);
  await requireOwn(userId, gear, gearIds);

  return db.transaction(async (tx) => {
    const values = { ...data, ...times };
    const [trip] = id
      ? await tx
          .update(trips)
          .set(values)
          .where(and(eq(trips.id, id), eq(trips.userId, userId)))
          .returning({ id: trips.id })
      : await tx
          .insert(trips)
          .values({ startedAt: new Date(), ...values, userId })
          .onConflictDoNothing()
          .returning({ id: trips.id });
    // The only thing that can clash is the index that allows one active trip.
    if (!trip) throw new AppError(id ? "notFound" : "tripActive");

    await tx.delete(tripGear).where(eq(tripGear.tripId, trip.id));
    if (gearIds.length > 0) {
      await tx
        .insert(tripGear)
        .values(gearIds.map((gearId) => ({ tripId: trip.id, gearId })));
    }
    return trip.id;
  });
}

export const startTrip = (userId: string, input: unknown) =>
  saveTrip(userId, input, { endedAt: null });

export async function addPastTrip(userId: string, input: unknown) {
  const { startedAt } = startedAtSchema.parse(input);
  return saveTrip(userId, input, {
    startedAt,
    endedAt: endOf(startedAt, input),
  });
}

const findOwn = async (userId: string, id: string) => {
  const [trip] = await db
    .select()
    .from(trips)
    .where(and(eq(trips.id, id), eq(trips.userId, userId)));
  if (!trip) throw new AppError("notFound");
  return trip;
};

// The duration of a trip in progress is not known yet, so it is left alone.
export async function updateTrip(userId: string, id: string, input: unknown) {
  const trip = await findOwn(userId, id);
  const { startedAt } = startedAtSchema.parse(input);
  const endedAt = trip.endedAt && endOf(startedAt, input);
  return saveTrip(userId, input, { startedAt, endedAt }, id);
}

// Ends now, unless the angler forgot to do it and corrects the duration.
export async function finishTrip(
  userId: string,
  id: string,
  input: Record<string, unknown>,
) {
  const trip = await findOwn(userId, id);
  const endedAt =
    input.hours || input.minutes ? endOf(trip.startedAt, input) : new Date();
  const { notes, isPublic } = tripSchema
    .pick({ notes: true, isPublic: true })
    .parse(input);

  // Finishing twice, because the answer got lost on the way, changes nothing.
  await db
    .update(trips)
    .set({ endedAt, notes, isPublic })
    .where(and(eq(trips.id, id), isNull(trips.endedAt)));
}

// Its catches stay in the log, outside of any trip.
export async function deleteTrip(userId: string, id: string) {
  await findOwn(userId, id);
  await db.delete(trips).where(eq(trips.id, id));
}
