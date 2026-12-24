import { Lock } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import type { SpotRef } from "@/db/queries/visibility";

import { NotLogged } from "./measures";

export function SpotName({ spot, link }: { spot: SpotRef; link?: boolean }) {
  const t = useTranslations();
  if (!spot) return <NotLogged />;
  if (spot === "hidden") {
    return (
      <span className="inline-flex items-center gap-1.5">
        <Lock aria-hidden className="size-4 shrink-0" />
        {t("catch.hiddenSpot")}
      </span>
    );
  }
  return (
    <span className="inline-flex max-w-full min-w-0 items-center gap-1.5">
      {link ? (
        <Link
          href={`/spots?spot=${spot.id}`}
          className="min-w-0 wrap-break-word text-teal-dark underline underline-offset-4"
        >
          {spot.name}
        </Link>
      ) : (
        <span className="min-w-0 wrap-break-word">{spot.name}</span>
      )}
      {!spot.isPublic && (
        <Lock
          role="img"
          aria-label={t("catch.hiddenSpot")}
          className="size-4 shrink-0 text-soft"
        />
      )}
    </span>
  );
}
