import { Clock, Fish, Lock } from "lucide-react";
import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";

import type { TripSummary } from "@/db/queries/trips";

import { Duration } from "./measures";
import { SpotName } from "./spot-name";

export function TripCard({ trip }: { trip: TripSummary }) {
  const t = useTranslations();

  return (
    <Link
      href={`/trips/${trip.id}`}
      className="flex h-full items-stretch gap-4 card p-3"
    >
      <Day date={trip.startedAt} />
      <span className="flex min-w-0 flex-1 flex-col justify-center gap-1.5">
        <span className="flex items-center gap-2">
          <span className="min-w-0 truncate font-bold">
            <SpotName spot={trip.spot} />
          </span>
          {!trip.isPublic && (
            <Lock
              role="img"
              aria-label={t("common.private")}
              className="ml-auto size-4 shrink-0 text-soft"
            />
          )}
        </span>
        <span className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold text-soft [&>span]:flex [&>span]:items-center [&>span]:gap-1.5 [&>span>svg]:size-4">
          <span>
            <Fish aria-hidden />
            {t("units.catches", { count: trip.catches })}
          </span>
          {trip.endedAt && (
            <span>
              <Clock aria-hidden />
              <Duration from={trip.startedAt} to={trip.endedAt} />
            </span>
          )}
        </span>
        {trip.modality && (
          <span className="text-sm font-semibold text-soft">
            {t(`modality.${trip.modality}`)}
          </span>
        )}
      </span>
    </Link>
  );
}

// The day, as on a tear-off calendar.
function Day({ date }: { date: Date }) {
  const format = useFormatter();
  return (
    <span className="flex w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-sea-1 py-2 text-center text-sea-dark">
      <span className="sr-only">
        {format.dateTime(date, { dateStyle: "full" })}
      </span>
      <span aria-hidden className="text-xs font-semibold">
        {format.dateTime(date, { weekday: "short" })}
      </span>
      <span
        aria-hidden
        className="font-display text-3xl leading-none font-bold"
      >
        {format.dateTime(date, { day: "numeric" })}
      </span>
      <span aria-hidden className="text-xs font-semibold">
        {format.dateTime(date, { month: "short" })}
      </span>
    </span>
  );
}
