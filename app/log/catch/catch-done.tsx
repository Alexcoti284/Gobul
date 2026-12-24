"use client";

import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import { Celebration } from "@/components/celebration";
import { Character } from "@/components/character";
import { ChestDialog } from "@/components/chest-dialog";
import { Icon } from "@/components/icon";
import { Letters } from "@/components/letters";
import { Length, Weight } from "@/components/measures";
import { SpeciesScene } from "@/components/species-scene";
import { StreakWeeks } from "@/components/streak-card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { WizardFooter } from "@/components/wizard/footer";
import { ResultCard } from "@/components/wizard/result-card";
import { speciesIds, type SpeciesId } from "@/data/catalog";
import type { Item } from "@/data/rewards";
import { parseDecimal } from "@/lib/decimal";
import { focusOnMount } from "@/lib/focus";
import type { Streak } from "@/lib/streak";
import { cn } from "@/lib/utils";

import type { SavedCatch } from "./catch-wizard";

type CatchDoneProps = {
  saved: SavedCatch;
  speciesId: SpeciesId;
  length: string;
  weight: string;
  tripId?: string;
  onAgain: () => void;
};

// One thing at a time: the catch and then, when it brings them, one more week
// and a chest.
export function CatchDone({
  saved,
  tripId,
  onAgain,
  ...draft
}: CatchDoneProps) {
  const t = useTranslations();
  const [step, setStep] = useState(0);
  const screens = [
    <Caught key="catch" saved={saved} {...draft} />,
    saved.streak && <OneMoreWeek key="streak" streak={saved.streak} />,
    saved.chest > 0 && <Won key="chest" chest={saved.chest} />,
  ].filter(Boolean);

  return (
    <div
      data-theme={step > 0 ? "dark" : undefined}
      className={cn(
        "flex flex-1 flex-col overflow-x-clip",
        step > 0 && "bg-navy text-white",
      )}
    >
      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center px-4 py-8 text-center">
        {screens[step]}
      </main>

      <WizardFooter>
        {step < screens.length - 1 ? (
          <Button
            size="lg"
            className="flex-1 sm:max-w-56"
            onClick={() => setStep(step + 1)}
          >
            {t("wizard.next")}
          </Button>
        ) : (
          <>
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
          </>
        )}
      </WizardFooter>
    </div>
  );
}

const titleClass = "mt-5 text-3xl outline-none sm:text-4xl";

function Caught({
  saved,
  speciesId,
  length,
  weight,
}: Pick<CatchDoneProps, "saved" | "speciesId" | "length" | "weight">) {
  const t = useTranslations();
  const format = useFormatter();
  const isNew = saved.count === 1;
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
    const timeout = setTimeout(() => setCaught(saved.species), 900);
    return () => clearTimeout(timeout);
  }, [saved.species]);

  return (
    <>
      <div className="relative isolate mt-6 mb-10 w-full max-w-80">
        <Celebration />
        <SpeciesScene
          id={speciesId}
          isCaught
          isNew={isNew}
          className="framed h-48"
        />
        <Character
          act="gobul:jump"
          then="gobul:cheer"
          className="absolute -right-4 -bottom-16 size-44 sm:-right-24 sm:size-52"
        />
      </div>

      <h1 ref={focusOnMount} tabIndex={-1} className={titleClass}>
        <Letters delay={250}>
          {t(isNew ? "catchWizard.newTitle" : "catchWizard.againTitle", {
            species: t(`species.${speciesId}`),
          })}
        </Letters>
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
              className="flex animate-pop items-center gap-2 rounded-2xl bg-sun faceted py-1.5 pr-4 pl-2 font-bold text-deep [animation-delay:700ms]"
            >
              <Icon name="gold" className="size-9" />
              {record}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-6 flex w-full gap-3">
        <ResultCard icon="measure" label={t("catch.length")}>
          <Length mm={length ? parseDecimal(length) * 10 : null} />
        </ResultCard>
        <ResultCard icon="scale" label={t("catch.weight")}>
          <Weight grams={weight ? parseDecimal(weight) * 1000 : null} />
        </ResultCard>
        <ResultCard icon="catch" label={t("catchWizard.count")}>
          {format.number(saved.count)}
        </ResultCard>
      </div>
    </>
  );
}

function OneMoreWeek({ streak }: { streak: Streak }) {
  const t = useTranslations("streak");
  const format = useFormatter();
  return (
    <>
      <div className="relative isolate">
        <Celebration className="text-sun/20" />
        {/* eslint-disable-next-line @next/next/no-img-element -- already small */}
        <img
          src="/art/alone/streak.webp"
          alt=""
          className="mx-auto size-64 animate-pop sm:size-72"
        />
        <Character
          act="remo:jump"
          then="remo:cheer"
          className="absolute -right-20 -bottom-2 size-40 max-xs:-right-12"
        />
      </div>
      <h1 ref={focusOnMount} tabIndex={-1} className={titleClass}>
        <span className="block animate-pop text-8xl leading-none text-sun">
          {format.number(streak.weeks)}
        </span>{" "}
        <Letters delay={250}>{t("weeks", { count: streak.weeks })}</Letters>
      </h1>
      <StreakWeeks streak={streak} className="mt-8 w-full max-w-sm" />
      <p className="mt-5 text-pretty text-soft">{t("rule")}</p>
    </>
  );
}

function Won({ chest }: { chest: number }) {
  const t = useTranslations();
  const [isOpen, setIsOpen] = useState(false);
  const [prize, setPrize] = useState<Item>();

  return (
    <>
      <div className="relative isolate">
        <Celebration className="text-sun/25" />
        {prize ? (
          // eslint-disable-next-line @next/next/no-img-element -- already small
          <img
            src={`/art/alone/${prize}.webp`}
            alt=""
            className="size-64 sm:size-72"
          />
        ) : (
          <Character act="chest:ready" className="size-64 sm:size-72" />
        )}
        <Character
          act="cranc:jump"
          then="cranc:cheer"
          className="absolute -right-16 bottom-0 size-32 max-xs:-right-8"
        />
      </div>
      <h1 ref={focusOnMount} tabIndex={-1} className={titleClass}>
        <Letters delay={250}>
          {prize ? t(`items.${prize}`) : t("rewards.earned")}
        </Letters>
      </h1>
      <p className="mt-2 text-lg text-pretty text-soft">
        {t(prize ? "rewards.wardrobeHint" : "rewards.earnedText")}
      </p>
      {!prize && (
        <Button size="lg" className="mt-7" onClick={() => setIsOpen(true)}>
          {t("rewards.open")}
        </Button>
      )}
      <ChestDialog
        chest={chest}
        waiting={1}
        open={isOpen}
        onOpenChange={setIsOpen}
        onPrize={setPrize}
      />
    </>
  );
}
