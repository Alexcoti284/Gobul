import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { EmptyState } from "@/components/empty-state";
import { TripCard } from "@/components/trip-card";
import { Button } from "@/components/ui/button";
import { listTrips } from "@/db/queries/trips";
import { requireUser } from "@/lib/auth";

const PAGE = 30;

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("trip"))("title") };
}

export default async function TripsPage({ searchParams }: PageProps<"/trips">) {
  const user = await requireUser();
  const t = await getTranslations();
  const show = Math.min(Number((await searchParams).show) || PAGE, 1000);
  // One more than needed tells whether there are others left.
  const trips = await listTrips(user.id, user.id, { limit: show + 1 });

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl">{t("trip.title")}</h1>
        <Button asChild>
          <Link href="/log">
            <Plus aria-hidden strokeWidth={3} />
            {t("common.add")}
          </Link>
        </Button>
      </div>

      {trips.length === 0 ? (
        <EmptyState title={t("trip.emptyTitle")} text={t("trip.emptyText")}>
          <Button size="lg" asChild>
            <Link href="/log/trip">{t("trip.startTitle")}</Link>
          </Button>
        </EmptyState>
      ) : (
        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {trips.slice(0, show).map((trip) => (
            <li key={trip.id}>
              <TripCard trip={trip} />
            </li>
          ))}
        </ul>
      )}
      {trips.length > show && (
        <Button variant="secondary" className="mx-auto mt-6 flex w-fit" asChild>
          <Link scroll={false} href={`/trips?show=${show + PAGE}`}>
            {t("common.showMore")}
          </Link>
        </Button>
      )}
    </>
  );
}
