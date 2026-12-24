import { ChevronRight } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { speciesIds } from "@/data/catalog";
import type { SpeciesCounts } from "@/db/queries/bestiary";

import { SpeciesArt } from "./species-art";
import { Progress } from "./ui/progress";

type BestiaryProgressProps = { counts: SpeciesCounts; href: string };

// How far a bestiary has got, as a way into it.
export function BestiaryProgress({ counts, href }: BestiaryProgressProps) {
  const t = useTranslations("bestiary");
  const caught = speciesIds.filter((id) => counts[id]);
  const next = speciesIds.filter((id) => !counts[id]);
  const label = t("progress", {
    caught: caught.length,
    total: speciesIds.length,
  });

  return (
    <Link href={href as Route} className="block card p-4">
      <span className="flex items-center justify-between gap-3 font-display text-lg font-bold">
        {t("title")}
        <ChevronRight aria-hidden className="size-5" strokeWidth={3} />
      </span>
      <span className="mt-2 flex gap-2">
        {[...caught.slice(-3), ...next].slice(0, 4).map((id) => (
          <span
            key={id}
            className="slot flex aspect-square flex-1 items-center p-1"
          >
            <SpeciesArt
              id={id}
              silhouette={!counts[id]}
              className={counts[id] ? undefined : "bg-slot-2"}
            />
          </span>
        ))}
      </span>
      <span className="mt-3 mb-2 block text-sm font-semibold text-soft">
        {label}
      </span>
      <Progress
        value={(caught.length / speciesIds.length) * 100}
        label={label}
      />
    </Link>
  );
}
