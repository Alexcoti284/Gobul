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
        "flex items-center",
        inPost ? "gap-3 py-3 hover:bg-mist" : "gap-4 card p-3",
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
          // Its pixels are whole on the screen of a phone.
          <SpeciesArt
            id={c.speciesId}
            className={inPost ? "w-12.5" : "w-18.75"}
          />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className="line-clamp-2 min-w-0 font-display text-lg leading-snug font-bold">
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
        <span className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-sm *:min-w-20 *:flex-auto">
          <span>
            <span className="block text-xs font-semibold text-soft">
              {t(
                c.lengthSource === "photo"
                  ? "catch.lengthEstimated"
                  : "catch.length",
              )}
            </span>
            <span className="font-bold whitespace-nowrap">
              <Length mm={c.lengthMm} />
            </span>
          </span>
          <span>
            <span className="block text-xs font-semibold text-soft">
              {t("catch.weight")}
            </span>
            <span className="font-bold whitespace-nowrap">
              <Weight grams={c.weightG} />
            </span>
          </span>
        </span>
      </span>
    </Link>
  );
}
