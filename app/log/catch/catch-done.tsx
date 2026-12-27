"use client";

import { Trophy } from "lucide-react";
import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";

import { takeTitleAction } from "@/actions/rewards";
import { Celebration } from "@/components/celebration";
import { Character } from "@/components/character";
import { Chest } from "@/components/chest";
import { ChestDialog } from "@/components/chest-dialog";
import { ItemArt } from "@/components/item-art";
import { Letters } from "@/components/letters";
import { Lighthouse } from "@/components/lighthouse";
import { Length, Weight } from "@/components/measures";
import { says } from "@/components/notice";
import { SpeciesScene } from "@/components/species-scene";
import { StreakWeeks } from "@/components/streak-card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { WizardFooter } from "@/components/wizard/footer";
import { ResultCard } from "@/components/wizard/result-card";
import { speciesIds, type SpeciesId } from "@/data/catalog";
import type { Item } from "@/data/rewards";
import type { Title } from "@/data/titles";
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

// One thing at a time: the catch and then, when it brings them, one more week, a
// title and a chest.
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
    saved.titles.length > 0 && <Titled key="title" titles={saved.titles} />,
    saved.chest > 0 && <Won key="chest" chest={saved.chest} />,
  ].filter(Boolean);

  return (
    <div className="flex flex-1 flex-col overflow-x-clip">
      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center px-4 py-8 text-center *:relative">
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
        <SpeciesScene id={speciesId} isCaught isNew={isNew} className="h-52" />
        <Character
          act={records.length > 0 ? "gobul:record" : "gobul:catch"}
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
              className="flex animate-pop items-center gap-2 rounded-full border-2 border-deep bg-sun px-4 py-2 font-extrabold text-deep [animation-delay:700ms]"
            >
              <Trophy aria-hidden className="size-5" />
              {record}
            </li>
          ))}
        </ul>
      )}

      {records.length > 0 && <Crew />}

      <div className="mt-6 flex w-full gap-3">
        <ResultCard tone="teal" label={t("catch.length")}>
          <Length mm={length ? parseDecimal(length) * 10 : null} />
        </ResultCard>
        <ResultCard tone="sun" label={t("catch.weight")}>
          <Weight grams={weight ? parseDecimal(weight) * 1000 : null} />
        </ResultCard>
        <ResultCard tone="coral" label={t("catchWizard.count")}>
          {format.number(saved.count)}
        </ResultCard>
      </div>
    </>
  );
}

const crew = ["gavina", "candil", "cranc", "rumbo"] as const;

// What the others make of a record, one after another.
function Crew() {
  const t = useTranslations("cast");
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    if (turn === crew.length - 1) return;
    const timeout = setTimeout(() => setTurn(turn + 1), 2800);
    return () => clearTimeout(timeout);
  }, [turn]);

  return (
    <div aria-hidden className="mt-6 flex w-80 flex-col items-center">
      <div className="grid w-full grid-cols-4 justify-items-center">
        {crew.map((who, i) => (
          <Character
            key={who}
            act={`${who}:${i > turn ? "idle" : "record"}`}
            className="size-18"
          />
        ))}
      </div>
      <p
        key={turn}
        className="relative mt-4 animate-pop inked bg-card px-4 py-2 text-sm font-bold"
      >
        {t(`${crew[turn]}.best`)}
      </p>
    </div>
  );
}

function OneMoreWeek({ streak }: { streak: Streak }) {
  const t = useTranslations("streak");
  const format = useFormatter();
  return (
    <>
      <div className="relative isolate">
        <Celebration />
        <Lighthouse isLit className="mx-auto size-56 animate-pop" />
        <Character
          act="rumbo:record"
          className="absolute -right-12 -bottom-2 size-40 sm:-right-20"
        />
      </div>
      <h1 ref={focusOnMount} tabIndex={-1} className={titleClass}>
        <span className="block animate-pop text-8xl leading-none text-sun [-webkit-text-stroke:0.13em_--theme(--color-deep)] [paint-order:stroke]">
          {format.number(streak.weeks)}
        </span>{" "}
        <Letters delay={250}>{t("weeks", { count: streak.weeks })}</Letters>
      </h1>
      <StreakWeeks streak={streak} className="mt-8 w-full max-w-sm" />
      <p className="mt-5 text-pretty text-soft">{t("rule")}</p>
    </>
  );
}

function Titled({ titles }: { titles: Title[] }) {
  const t = useTranslations();
  const [taken, setTaken] = useState<Title>();
  const [isTaking, startTaking] = useTransition();

  const take = (title: Title) =>
    startTaking(async () => {
      const result = await takeTitleAction(title);
      if (!result.ok) {
        toast.error(t(`errors.${result.error}`));
        return;
      }
      setTaken(title);
      says(t("rewards.titleTaken"), "gavina:love");
    });

  return (
    <>
      <div className="relative isolate">
        <Celebration />
        <Character act="gavina:record" className="mx-auto size-56" />
      </div>
      <h1
        ref={focusOnMount}
        tabIndex={-1}
        className="mt-6 font-sans text-base font-bold text-soft outline-none"
      >
        {t("rewards.titleWon", { count: titles.length })}
      </h1>
      <ul className="mt-2 flex w-full flex-col gap-6">
        {titles.map((title, i) => (
          <li key={title}>
            <p className="font-display text-3xl font-semibold sm:text-4xl">
              <Letters delay={250}>{t(`titles.${title}.name`)}</Letters>
            </p>
            <Button
              className="mt-4"
              variant={i === 0 ? "primary" : "secondary"}
              disabled={isTaking || taken === title}
              onClick={() => take(title)}
            >
              {t(taken === title ? "rewards.worn" : "rewards.takeTitle")}
            </Button>
          </li>
        ))}
      </ul>
      <p className={cn("mt-5 text-pretty text-soft", taken && "invisible")}>
        {t("rewards.titleWonText")}
      </p>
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
        <Celebration />
        {prize ? (
          <ItemArt item={prize} className="size-64 sm:size-72" />
        ) : (
          <Chest className="size-56" />
        )}
        <Character
          act="cranc:catch"
          className="absolute -right-8 bottom-0 size-32 sm:-right-16"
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
