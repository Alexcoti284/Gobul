"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";

import { Timer } from "./timer";

// Keeps the trip in progress one tap away from anywhere.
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
      className="mb-6 flex min-h-12 items-center gap-3 rounded-2xl bg-turquoise-1 px-4 font-extrabold text-turquoise-dark hover:bg-turquoise-2"
    >
      <span
        aria-hidden
        className="size-3 animate-pulse rounded-full bg-turquoise-dark"
      />
      <span className="flex-1">{t("inProgress")}</span>
      <Timer since={trip.startedAt} />
      <ChevronRight aria-hidden className="size-5" strokeWidth={3} />
    </Link>
  );
}
