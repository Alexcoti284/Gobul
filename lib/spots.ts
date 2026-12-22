import "server-only";

import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { spots } from "@/db/schema";

import { AppError } from "./errors";
import { spotSchema } from "./validation";

const isOwn = (userId: string, id: string) =>
  and(eq(spots.id, id), eq(spots.userId, userId));

// Without an id, creates it.
export async function saveSpot(
  userId: string,
  id: string | null,
  input: unknown,
) {
  const data = spotSchema.parse(input);
  const [spot] = id
    ? await db
        .update(spots)
        .set(data)
        .where(isOwn(userId, id))
        .returning({ id: spots.id })
    : await db
        .insert(spots)
        .values({ ...data, userId })
        .returning({ id: spots.id });
  if (!spot) throw new AppError("notFound");
  return spot.id;
}

// Its catches and trips stay, just without a place.
export async function deleteSpot(userId: string, id: string) {
  const deleted = await db
    .delete(spots)
    .where(isOwn(userId, id))
    .returning({ id: spots.id });
  if (deleted.length === 0) throw new AppError("notFound");
}
