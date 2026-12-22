import { Clock, Fish, Lock, MapPin } from "lucide-react";
import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";

import type { TripSummary } from "@/db/queries/trips";

import { Duration } from "./measures";
import { SpotName } from "./spot-name";

export function TripCard({ trip }: { trip: TripSummary }) {
  const t = useTranslations();
  const format = useFormatter();

  return (
    <Link
      href={`/trips/${trip.id}`}
      className="block h-full rounded-3xl border-2 border-sand-2 bg-white p-4 hover:bg-sand-1"
    >
      <span className="flex items-center gap-2">
        <span className="font-display text-lg font-semibold first-letter:uppercase">
          {format.dateTime(trip.startedAt, { dateStyle: "full" })}
        </span>
        {!trip.isPublic && (
          <Lock
            role="img"
            aria-label={t("common.private")}
            className="size-4 shrink-0 text-soft"
          />
        )}
      </span>
      <span className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-sm font-bold [&>span]:flex [&>span]:min-w-0 [&>span]:items-center [&>span]:gap-1.5 [&>span>svg]:size-4 [&>span>svg]:shrink-0 [&>span>svg]:text-soft">
        <span>
          <Clock aria-hidden />
          {trip.endedAt && <Duration from={trip.startedAt} to={trip.endedAt} />}
        </span>
        <span>
          <Fish aria-hidden />
          {t("units.catches", { count: trip.catches })}
        </span>
        <span>
          <MapPin aria-hidden />
          <SpotName spot={trip.spot} />
        </span>
      </span>
    </Link>
  );
}
