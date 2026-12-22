import { Lock } from "lucide-react";
import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";

import type { CatchSummary } from "@/db/queries/catches";
import { cn } from "@/lib/utils";

import { Length, Weight } from "./measures";
import { SpeciesArt } from "./species-art";

type CatchCardProps = {
  catch: CatchSummary;
  showSpecies?: boolean;
  // Inside a post there is already a card around it, and a date.
  inPost?: boolean;
};

// One catch in a list. The whole card opens it.
export function CatchCard({
  catch: c,
  showSpecies = true,
  inPost = false,
}: CatchCardProps) {
  const t = useTranslations();
  const format = useFormatter();
  const date = format.dateTime(c.caughtAt, { dateStyle: "medium" });

  return (
    <Link
      href={`/catches/${c.id}`}
      className={cn(
        "flex items-center hover:bg-sand-1",
        inPost
          ? "gap-3 rounded-2xl py-3"
          : "gap-4 rounded-3xl border-2 border-sand-2 bg-white p-3",
      )}
    >
      <span
        className={cn(
          "flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-sea-1",
          inPost ? "size-16" : "size-20",
        )}
      >
        {c.photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- needs the cookie
          <img
            src={`/api/photos/${c.photo}?size=small`}
            alt={t("catch.photoAlt", { species: t(`species.${c.speciesId}`) })}
            loading="lazy"
            className="size-full object-cover"
          />
        ) : (
          <SpeciesArt id={c.speciesId} className="p-1.5" />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className="truncate font-display text-lg font-semibold">
            {showSpecies ? t(`species.${c.speciesId}`) : date}
          </span>
          {!c.isPublic && (
            <Lock
              role="img"
              aria-label={t("common.private")}
              className="size-4 shrink-0 text-soft"
            />
          )}
        </span>
        {showSpecies && !inPost && (
          <span className="block text-sm font-semibold text-soft">{date}</span>
        )}
        <span className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-sm">
          <span className="min-w-24 flex-1">
            <span className="block text-xs font-bold text-soft">
              {t(
                c.lengthSource === "photo"
                  ? "catch.lengthEstimated"
                  : "catch.length",
              )}
            </span>
            <span className="font-extrabold whitespace-nowrap">
              <Length mm={c.lengthMm} />
            </span>
          </span>
          <span className="min-w-24 flex-1">
            <span className="block text-xs font-bold text-soft">
              {t("catch.weight")}
            </span>
            <span className="font-extrabold whitespace-nowrap">
              <Weight grams={c.weightG} />
            </span>
          </span>
        </span>
      </span>
    </Link>
  );
}
