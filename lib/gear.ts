import "server-only";

import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { gear } from "@/db/schema";

import { AppError } from "./errors";
import { gearSchema } from "./validation";

const isOwn = (userId: string, id: string) =>
  and(eq(gear.id, id), eq(gear.userId, userId));

// Without an id, creates it.
export async function saveGear(
  userId: string,
  id: string | null,
  input: unknown,
) {
  const data = gearSchema.parse(input);
  const [item] = id
    ? await db
        .update(gear)
        .set(data)
        .where(isOwn(userId, id))
        .returning({ id: gear.id })
    : await db
        .insert(gear)
        .values({ ...data, userId })
        .returning({ id: gear.id });
  if (!item) throw new AppError("notFound");
  return item.id;
}

export async function deleteGear(userId: string, id: string) {
  const deleted = await db
    .delete(gear)
    .where(isOwn(userId, id))
    .returning({ id: gear.id });
  if (deleted.length === 0) throw new AppError("notFound");
}
