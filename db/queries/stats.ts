import "server-only";

import { and, count, eq, isNotNull, max, sql, type SQL } from "drizzle-orm";
import type { PgColumn } from "drizzle-orm/pg-core";

import type { SpeciesId } from "@/data/catalog";
import { db } from "@/db";
import { catches, trips } from "@/db/schema";
import { addMonths, currentMonth } from "@/lib/months";

// Your own numbers, private things included. Months are those of the angler's
// time zone. Without a year, everything counts and the evolution covers the
// last twelve months.
export async function getStats(
  userId: string,
  timeZone: string,
  year?: string,
) {
  const local = (column: PgColumn) => sql`(${column} at time zone ${timeZone})`;
  const month = (column: PgColumn) =>
    sql<string>`to_char(${local(column)}, 'YYYY-MM')`;

  const caught = await db
    .select({ month: month(catches.caughtAt), catches: count() })
    .from(catches)
    .where(eq(catches.userId, userId))
    .groupBy(sql`1`);
  const fished = await db
    .select({
      month: month(trips.startedAt),
      trips: count(),
      minutes:
        sql`sum(extract(epoch from ${trips.endedAt} - ${trips.startedAt}) / 60)`.mapWith(
          Number,
        ),
    })
    .from(trips)
    .where(and(eq(trips.userId, userId), isNotNull(trips.endedAt)))
    .groupBy(sql`1`);

  // The first catch that reached the best value, or null if none has one.
  const holder = (column: PgColumn) =>
    sql<
      string | null
    >`(array_agg(${catches.id} order by ${column} desc, ${catches.caughtAt}) filter (where ${column} is not null))[1]`;
  const inYear: SQL | undefined = year
    ? sql`to_char(${local(catches.caughtAt)}, 'YYYY') = ${year}`
    : undefined;
  const species = await db
    .select({
      id: sql<SpeciesId>`${catches.speciesId}`,
      count: count(),
      longest: max(catches.lengthMm),
      longestId: holder(catches.lengthMm),
      heaviest: max(catches.weightG),
      heaviestId: holder(catches.weightG),
    })
    .from(catches)
    .where(and(eq(catches.userId, userId), inYear))
    .groupBy(catches.speciesId)
    .orderBy(sql`count(*) desc`, catches.speciesId);

  const lastMonth = year ? `${year}-12` : currentMonth(timeZone);
  const months = Array.from({ length: 12 }, (_, i) =>
    addMonths(lastMonth, i - 11),
  );

  const of = <T extends { month: string }>(rows: T[]) =>
    rows.filter((row) => !year || row.month.startsWith(year));
  const total = (values: number[]) => values.reduce((sum, n) => sum + n, 0);
  return {
    years: [
      ...new Set([...caught, ...fished].map((row) => row.month.slice(0, 4))),
    ]
      .sort()
      .reverse(),
    trips: total(of(fished).map((row) => row.trips)),
    minutes: total(of(fished).map((row) => row.minutes)),
    catches: total(of(caught).map((row) => row.catches)),
    species,
    months: months.map((month) => ({
      month,
      catches: caught.find((row) => row.month === month)?.catches ?? 0,
      minutes: fished.find((row) => row.month === month)?.minutes ?? 0,
    })),
  };
}
export type Stats = Awaited<ReturnType<typeof getStats>>;
