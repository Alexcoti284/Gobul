import { Lock } from "lucide-react";
import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";

import type { CatchSummary } from "@/db/queries/catches";

import { Length, Weight } from "./measures";
import { SpeciesArt } from "./species-art";

// One catch in a list. The whole card opens it.
export function CatchCard({
  catch: c,
  showSpecies = true,
}: {
  catch: CatchSummary;
  showSpecies?: boolean;
}) {
  const t = useTranslations();
  const format = useFormatter();
  const date = format.dateTime(c.caughtAt, { dateStyle: "medium" });

  return (
    <Link
      href={`/catches/${c.id}`}
      className="flex items-center gap-4 rounded-3xl border-2 border-sand-2 bg-white p-3 hover:bg-sand-1"
    >
      <span className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-sea-1">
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
        {showSpecies && (
          <span className="block text-sm font-semibold text-soft">{date}</span>
        )}
        <span className="mt-1.5 grid grid-cols-2 gap-2 text-sm">
          <span>
            <span className="block text-xs font-bold text-soft">
              {t(
                c.lengthSource === "photo"
                  ? "catch.lengthEstimated"
                  : "catch.length",
              )}
            </span>
            <span className="font-extrabold">
              <Length mm={c.lengthMm} />
            </span>
          </span>
          <span>
            <span className="block text-xs font-bold text-soft">
              {t("catch.weight")}
            </span>
            <span className="font-extrabold">
              <Weight grams={c.weightG} />
            </span>
          </span>
        </span>
      </span>
    </Link>
  );
}
