import { Lock } from "lucide-react";
import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";

import type { CatchSummary } from "@/db/queries/catches";
import { cn } from "@/lib/utils";

import { Length, Weight } from "./measures";
import { SpeciesArt } from "./species-art";

type CatchCardProps = { catch: CatchSummary; showSpecies?: boolean };

// One catch in a list. The whole card opens it.
export function CatchCard({ catch: c, showSpecies = true }: CatchCardProps) {
  const t = useTranslations();
  const format = useFormatter();
  const date = format.dateTime(c.caughtAt, { dateStyle: "medium" });

  return (
    <Link
      href={`/catches/${c.id}`}
      className="flex h-full card items-center gap-4 p-3"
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
          <span className="line-clamp-2 min-w-0 font-display text-lg leading-snug font-semibold">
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
          <span className="block text-sm font-bold text-soft">{date}</span>
        )}
        <Measures catch={c} className="mt-1" />
      </span>
    </Link>
  );
}

/** Its length and its weight, each with its name. */
export function Measures({
  catch: c,
  className,
}: {
  catch: CatchSummary;
  className?: string;
}) {
  const t = useTranslations("catch");
  return (
    <span
      className={cn(
        "flex flex-wrap gap-x-3 gap-y-1 text-sm *:min-w-20 *:flex-auto",
        className,
      )}
    >
      <span>
        <span className="block text-xs font-bold text-soft">
          {t(c.lengthSource === "photo" ? "lengthEstimated" : "length")}
        </span>
        <span className="font-extrabold whitespace-nowrap">
          <Length mm={c.lengthMm} />
        </span>
      </span>
      <span>
        <span className="block text-xs font-bold text-soft">{t("weight")}</span>
        <span className="font-extrabold whitespace-nowrap">
          <Weight grams={c.weightG} />
        </span>
      </span>
    </span>
  );
}
