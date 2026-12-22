import "server-only";

import { and, eq, inArray } from "drizzle-orm";

import { db } from "@/db";
import type { gear, spots, trips } from "@/db/schema";

import { AppError } from "./action";

// Nobody can attach someone else's spot, trip or gear to their own things.
export async function requireOwn(
  userId: string,
  table: typeof gear | typeof spots | typeof trips,
  ids: (string | null | undefined)[],
) {
  const wanted = [...new Set(ids.filter((id) => id != null))];
  if (wanted.length === 0) return;
  const found = await db.$count(
    table,
    and(eq(table.userId, userId), inArray(table.id, wanted)),
  );
  if (found !== wanted.length) throw new AppError("notFound");
}
