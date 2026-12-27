import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { getFormatter, getTimeZone, getTranslations } from "next-intl/server";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { ShowMore } from "@/components/show-more";
import { TripCard } from "@/components/trip-card";
import { Button } from "@/components/ui/button";
import { listTrips } from "@/db/queries/trips";
import { requireUser } from "@/lib/auth";
import { middleOf, monthOf } from "@/lib/months";

const PAGE = 30;

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("trip"))("title") };
}

export default async function TripsPage({ searchParams }: PageProps<"/trips">) {
  const user = await requireUser();
  const t = await getTranslations();
  const format = await getFormatter();
  const timeZone = await getTimeZone();
  const show = Math.min(Number((await searchParams).show) || PAGE, 1000);
  // One more than needed tells whether there are others left.
  const trips = await listTrips(user.id, user.id, { limit: show + 1 });
  const months = Object.entries(
    Object.groupBy(trips.slice(0, show), ({ startedAt }) =>
      monthOf(startedAt, timeZone),
    ),
  );

  return (
    <>
      <PageHeader act="rumbo:idle" title={t("trip.title")}>
        <Button variant="secondary" asChild>
          <Link href="/log">
            <Plus aria-hidden strokeWidth={3} />
            {t("common.add")}
          </Link>
        </Button>
      </PageHeader>

      {trips.length === 0 && (
        <EmptyState
          act="candil:empty"
          title={t("trip.emptyTitle")}
          text={t("trip.emptyText")}
        >
          <Button size="lg" asChild>
            <Link href="/log/trip">{t("trip.startTitle")}</Link>
          </Button>
        </EmptyState>
      )}
      {months.map(([month, trips = []]) => (
        <section key={month} className="mt-8">
          <h2 className="flex items-baseline justify-between gap-4 text-xl">
            <span className="first-letter:uppercase">
              {format.dateTime(middleOf(month), {
                month: "long",
                year: "numeric",
              })}
            </span>
            <span className="font-sans text-sm font-bold text-soft">
              {t("units.trips", { count: trips.length })}
            </span>
          </h2>
          <ul className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {trips.map((trip) => (
              <li key={trip.id}>
                <TripCard trip={trip} />
              </li>
            ))}
          </ul>
        </section>
      ))}
      {trips.length > show && <ShowMore href={`/trips?show=${show + PAGE}`} />}
    </>
  );
}
