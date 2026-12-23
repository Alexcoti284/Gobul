"use client";

import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import { Bubbles } from "@/components/bubbles";
import { Mascot } from "@/components/mascot";
import { Length, Weight } from "@/components/measures";
import { PixelIcon } from "@/components/pixel-icon";
import { SpeciesArt } from "@/components/species-art";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { WizardFooter } from "@/components/wizard/footer";
import { ResultCard } from "@/components/wizard/result-card";
import { speciesIds, type SpeciesId } from "@/data/catalog";
import { parseDecimal } from "@/lib/decimal";
import { focusOnMount } from "@/lib/focus";

import type { SavedCatch } from "./catch-wizard";

type CatchDoneProps = {
  saved: SavedCatch;
  speciesId: SpeciesId;
  length: string;
  weight: string;
  tripId?: string;
  onAgain: () => void;
};

export function CatchDone({
  saved,
  speciesId,
  length,
  weight,
  tripId,
  onAgain,
}: CatchDoneProps) {
  const t = useTranslations();
  const format = useFormatter();
  const isNew = saved.count === 1;
  const species = t(`species.${speciesId}`);
  const text = isNew
    ? t("catchWizard.newText", {
        caught: saved.species,
        total: speciesIds.length,
      })
    : t("catchWizard.againText", { count: saved.count });
  const records = [
    saved.lengthRecord && t("catchWizard.lengthRecord"),
    saved.weightRecord && t("catchWizard.weightRecord"),
  ].filter((record) => record !== false);

  // The bar starts where the bestiary was and moves forward.
  const [caught, setCaught] = useState(saved.species - 1);
  useEffect(() => {
    const timeout = setTimeout(() => setCaught(saved.species), 700);
    return () => clearTimeout(timeout);
  }, [saved.species]);

  return (
    <div className="relative isolate flex flex-1 flex-col">
      <Bubbles />
      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center px-4 py-8 text-center">
        <div className="relative w-64 max-w-full">
          <SpeciesArt id={speciesId} silhouette />
          <SpeciesArt
            id={speciesId}
            className="absolute inset-0 animate-reveal"
          />
        </div>
        <Mascot gesture="jump" then="cheer" className="-mt-12 size-56" />

        <h1
          ref={focusOnMount}
          tabIndex={-1}
          className="mt-4 text-3xl outline-none"
        >
          {t(isNew ? "catchWizard.newTitle" : "catchWizard.againTitle", {
            species,
          })}
        </h1>
        <p className="mt-2 text-lg text-soft">{text}</p>
        {isNew && (
          <Progress
            value={(caught / speciesIds.length) * 100}
            label={text}
            className="mt-4 max-w-xs"
          />
        )}

        {records.length > 0 && (
          <ul className="mt-5 flex flex-wrap justify-center gap-2">
            {records.map((record) => (
              <li
                key={record}
                className="flex animate-pop items-center gap-2 rounded-full bg-sun px-4 py-2 font-extrabold text-deep"
              >
                <PixelIcon name="ranking" />
                {record}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-7 flex w-full gap-3">
          <ResultCard tone="turquoise" label={t("catch.length")}>
            <Length mm={length ? parseDecimal(length) * 10 : null} />
          </ResultCard>
          <ResultCard tone="sun" label={t("catch.weight")}>
            <Weight grams={weight ? parseDecimal(weight) * 1000 : null} />
          </ResultCard>
          <ResultCard tone="coral" label={t("catchWizard.count")}>
            {format.number(saved.count)}
          </ResultCard>
        </div>
      </main>

      <WizardFooter>
        <Button
          variant="secondary"
          size="lg"
          className="mr-auto flex-1 px-3 sm:max-w-56"
          onClick={onAgain}
        >
          {t("catchWizard.again")}
        </Button>
        <Button size="lg" className="flex-1 px-3 sm:max-w-56" asChild>
          {tripId ? (
            <Link replace href={`/trips/${tripId}`}>
              {t("catchWizard.backToTrip")}
            </Link>
          ) : (
            <Link replace href={`/catches/${saved.id}`}>
              {t("catchWizard.view")}
            </Link>
          )}
        </Button>
      </WizardFooter>
    </div>
  );
}
