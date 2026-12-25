"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";

import { Timer } from "./timer";

// On phones, keeps the trip in progress one tap away from anywhere. Larger
// screens have it in the side panel.
export function ActiveTripBar({
  trip,
}: {
  trip: { id: string; startedAt: Date };
}) {
  const t = useTranslations("trip");
  if (usePathname().startsWith(`/trips/${trip.id}`)) return null;

  return (
    <Link
      href={`/trips/${trip.id}`}
      className="flex min-h-11 items-center gap-3 bg-teal-1 px-4 text-sm font-extrabold text-teal-dark"
    >
      <span
        aria-hidden
        className="size-2.5 animate-pulse rounded-full bg-teal"
      />
      <span className="flex-1">{t("inProgress")}</span>
      <Timer since={trip.startedAt} />
      <ChevronRight aria-hidden className="size-5" strokeWidth={2.5} />
    </Link>
  );
}
