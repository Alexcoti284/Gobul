import "server-only";

import { and, count, countDistinct, eq, lte, or, sql } from "drizzle-orm";

import { defaultTimeZone } from "@/config/site";
import { db } from "@/db";
import { catches, users } from "@/db/schema";

const TOP = 50;

// Public catches of a month, "2026-12". Its limits are the same for everybody,
// whatever their time zone. Whoever looks always finds their own place too.
export async function getRanking(viewerId: string, month: string) {
  const start = sql`(${`${month}-01`}::timestamp at time zone ${defaultTimeZone})`;
  const end = sql`((${`${month}-01`}::timestamp + interval '1 month') at time zone ${defaultTimeZone})`;

  const ranking = db.$with("ranking").as(
    db
      .select({
        id: users.id,
        username: users.username,
        name: users.name,
        avatar: users.avatar,
        catches: count().as("catches"),
        species: countDistinct(catches.speciesId).as("species"),
        position: sql<number>`rank() over (order by count(*) desc)`
          .mapWith(Number)
          .as("position"),
        // Ties share the position, so the list is cut and sorted by row.
        row: sql<number>`row_number() over (order by count(*) desc, count(distinct ${catches.speciesId}) desc, ${users.username})`
          .mapWith(Number)
          .as("row"),
      })
      .from(catches)
      .innerJoin(users, eq(users.id, catches.userId))
      .where(
        and(
          eq(catches.isPublic, true),
          sql`${catches.caughtAt} >= ${start}`,
          sql`${catches.caughtAt} < ${end}`,
        ),
      )
      .groupBy(users.id),
  );
  return db
    .with(ranking)
    .select()
    .from(ranking)
    .where(or(lte(ranking.row, TOP), eq(ranking.id, viewerId)))
    .orderBy(ranking.row);
}
export type RankingRow = Awaited<ReturnType<typeof getRanking>>[number];
