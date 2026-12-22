import "server-only";

import { createHash } from "node:crypto";
import { eq, lt, sql } from "drizzle-orm";

import { db } from "@/db";
import { rateLimits } from "@/db/schema";

const hash = (key: string) => createHash("sha256").update(key).digest("hex");

// Counts one use of the key and says whether it is over the limit.
export async function isOverLimit(key: string, limit: number, minutes: number) {
  const now = new Date();
  const resetAt = new Date(now.getTime() + minutes * 60_000);

  const [row] = await db
    .insert(rateLimits)
    .values({ key: hash(key), hits: 1, resetAt })
    .onConflictDoUpdate({
      target: rateLimits.key,
      set: {
        hits: sql`case when ${rateLimits.resetAt} < ${now} then 1 else ${rateLimits.hits} + 1 end`,
        resetAt: sql`case when ${rateLimits.resetAt} < ${now} then ${resetAt} else ${rateLimits.resetAt} end`,
      },
    })
    .returning({ hits: rateLimits.hits });

  return row.hits > limit;
}

export async function clearLimit(key: string) {
  await db.delete(rateLimits).where(eq(rateLimits.key, hash(key)));
  await db.delete(rateLimits).where(lt(rateLimits.resetAt, new Date()));
}
