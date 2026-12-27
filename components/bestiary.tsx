"use client";

import { Search } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useFormatter, useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";

import { EmptyState } from "@/components/empty-state";
import { Length, Weight } from "@/components/measures";
import { Pill } from "@/components/pill";
import { SpeciesArt } from "@/components/species-art";
import { SpeciesScene } from "@/components/species-scene";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { inputClass } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  habitatOf,
  isSpeciesId,
  scientificName,
  speciesIds,
  type SpeciesId,
} from "@/data/catalog";
import type { BestiaryEntries, SpeciesEntry } from "@/db/queries/bestiary";
import { matchesSearch } from "@/lib/search";
import { cn } from "@/lib/utils";

type BestiaryProps = {
  entries: BestiaryEntries;
  basePath: string;
  isMine?: boolean;
};

const statuses = ["all", "caught", "missing"] as const;
const habitats = ["all", "sea", "fresh"] as const;

// All the species. The one chosen is explained at the side or, on phones, in a
// sheet.
export function Bestiary({ entries, basePath, isMine }: BestiaryProps) {
  const t = useTranslations();
  const params = useSearchParams();
  // Kept in the address too, so coming back from a species finds them as left.
  const [filters, setFilters] = useState({
    q: params.get("q") ?? "",
    status: params.get("status") ?? "all",
    habitat: params.get("habitat") ?? "all",
    species: params.get("species") ?? "",
  });
  const [isOpen, setIsOpen] = useState(false);

  function change(changes: Partial<typeof filters>) {
    const next = { ...filters, ...changes };
    setFilters(next);
    const used = Object.entries(next).filter(
      ([, value]) => value && value !== "all",
    );
    window.history.replaceState(
      null,
      "",
      `?${new URLSearchParams(Object.fromEntries(used))}`,
    );
  }

  const total = speciesIds.length;
  const caught = speciesIds.filter((id) => entries[id]);
  const progress = t("bestiary.progress", { caught: caught.length, total });
  const found = speciesIds.filter(
    (id) =>
      matchesSearch(filters.q, t(`species.${id}`), scientificName(id)) &&
      (filters.status === "all" ||
        !!entries[id] === (filters.status === "caught")) &&
      (filters.habitat === "all" || habitatOf(id) === filters.habitat),
  );

  // Without a choice, the last one that was caught.
  const latest = caught.toSorted(
    (a, b) => Number(entries[b]!.last) - Number(entries[a]!.last),
  );
  const chosen =
    [filters.species, ...latest].find((id) =>
      found.includes(id as SpeciesId),
    ) ?? found[0];
  const isKnown = chosen && isSpeciesId(chosen);

  return (
    <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_18rem] xl:grid-cols-[minmax(0,1fr)_24rem] xl:gap-8 2xl:grid-cols-[minmax(0,1fr)_28rem]">
      <search className="flex flex-col gap-3 lg:col-span-2 xl:flex-row xl:items-center xl:gap-6">
        <div className="relative xl:flex-1">
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-soft"
          />
          <input
            type="search"
            value={filters.q}
            onChange={(event) => change({ q: event.target.value })}
            placeholder={t("catchWizard.search")}
            aria-label={t("catchWizard.search")}
            className={`${inputClass} pl-12`}
          />
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-3">
          <fieldset className="flex flex-wrap gap-2">
            <legend className="sr-only">{t("bestiary.status")}</legend>
            {statuses.map((status) => (
              <Pill
                key={status}
                type="radio"
                name="status"
                checked={filters.status === status}
                onChange={() => change({ status })}
              >
                {t(`bestiary.${status}`)}
              </Pill>
            ))}
          </fieldset>
          <fieldset className="flex flex-wrap gap-2">
            <legend className="sr-only">{t("bestiary.habitat")}</legend>
            {habitats.map((habitat) => (
              <Pill
                key={habitat}
                type="radio"
                name="habitat"
                checked={filters.habitat === habitat}
                onChange={() => change({ habitat })}
              >
                {t(`bestiary.habitats.${habitat}`)}
              </Pill>
            ))}
          </fieldset>
        </div>
      </search>

      <section aria-label={t("bestiary.box")}>
        <div className="mb-6 card p-4 sm:flex sm:items-center sm:gap-5 lg:max-xl:block">
          <p className="mb-2 font-extrabold sm:mb-0 lg:max-xl:mb-2">
            {progress}
          </p>
          <Progress
            value={(caught.length / total) * 100}
            label={progress}
            className="sm:w-auto sm:flex-1"
          />
        </div>
        <p role="status" className="sr-only">
          {t("bestiary.results", { count: found.length })}
        </p>
        {found.length === 0 ? (
          <EmptyState
            act="candil:empty"
            title={t("bestiary.noneTitle")}
            text={t("bestiary.noneText")}
          >
            <Button
              variant="secondary"
              onClick={() => change({ q: "", status: "all", habitat: "all" })}
            >
              {t("bestiary.clear")}
            </Button>
          </EmptyState>
        ) : (
          <ul className="grid grid-cols-3 gap-x-3 gap-y-5 sm:tiles-28 2xl:tiles-36">
            {found.map((id) => (
              <Slot
                key={id}
                id={id}
                count={entries[id]?.count ?? 0}
                isChosen={id === chosen}
                onChoose={() => {
                  change({ species: id });
                  if (!matchMedia("(width >= 64rem)").matches) setIsOpen(true);
                }}
              />
            ))}
          </ul>
        )}
      </section>

      {isKnown && (
        <>
          <section
            aria-labelledby="species-name"
            className="sticky top-6 card p-5 max-lg:hidden"
          >
            <h2 id="species-name" className="text-2xl leading-tight">
              {t(`species.${chosen}`)}
            </h2>
            <p className="mb-4 text-soft italic">{scientificName(chosen)}</p>
            <Details
              id={chosen}
              entry={entries[chosen]}
              href={`${basePath}/${chosen}`}
              isMine={isMine}
            />
          </section>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent
              sheet
              title={t(`species.${chosen}`)}
              description={<i>{scientificName(chosen)}</i>}
            >
              <Details
                id={chosen}
                entry={entries[chosen]}
                href={`${basePath}/${chosen}`}
                isMine={isMine}
              />
            </DialogContent>
          </Dialog>
        </>
      )}
    </div>
  );
}

type SlotProps = {
  id: SpeciesId;
  count: number;
  isChosen: boolean;
  onChoose: () => void;
};

function Slot({ id, count, isChosen, onChoose }: SlotProps) {
  const t = useTranslations();
  const format = useFormatter();
  const caught =
    count > 0 ? t("units.catches", { count }) : t("bestiary.notCaught");

  return (
    <li>
      <button
        type="button"
        aria-pressed={isChosen}
        onClick={onChoose}
        className="group block w-full cursor-pointer rounded-sheet text-center"
      >
        <span
          className={cn(
            "relative flex aspect-6/5 items-center rounded-sheet border-2 p-2 sm:p-3",
            count > 0 ? "border-pen bg-teal-2" : "border-transparent bg-sea-1",
            isChosen && "outline-3 outline-offset-2 outline-teal-edge",
          )}
        >
          <SpeciesArt
            id={id}
            silhouette={count === 0}
            className="transition-transform group-hover:-translate-y-1"
          />
          {count > 0 && (
            <span
              aria-hidden
              className="absolute -right-0.5 -bottom-1 rounded-full border-2 border-deep bg-sun px-2 text-sm font-extrabold text-deep"
            >
              ×{format.number(count)}
            </span>
          )}
        </span>
        <span
          className={cn(
            "mt-2 block text-sm leading-tight font-extrabold wrap-break-word",
            count === 0 && "text-soft",
          )}
        >
          {t.rich("bestiary.slot", {
            name: t(`species.${id}`),
            caught,
            hidden: (text) => <span className="sr-only">{text}</span>,
          })}
        </span>
      </button>
    </li>
  );
}

type DetailsProps = {
  id: SpeciesId;
  entry: SpeciesEntry | undefined;
  href: string;
  isMine?: boolean;
};

function Details({ id, entry, href, isMine }: DetailsProps) {
  const t = useTranslations();
  const format = useFormatter();
  const date = (value: Date) => format.dateTime(value, { dateStyle: "medium" });

  return (
    <>
      <SpeciesScene key={id} id={id} isCaught={!!entry} className="h-44" />
      {entry ? (
        <dl className="mt-5">
          <Row label={t("bestiary.times")}>{format.number(entry.count)}</Row>
          <Row label={t("bestiary.longest")}>
            <Length mm={entry.longest} />
          </Row>
          <Row label={t("bestiary.heaviest")}>
            <Weight grams={entry.heaviest} />
          </Row>
          <Row label={t("bestiary.first")}>{date(entry.first)}</Row>
          <Row label={t("bestiary.last")}>{date(entry.last)}</Row>
          {entry.places.length > 0 && (
            <Row label={t("bestiary.places")}>
              {format.list(entry.places, { type: "unit" })}
            </Row>
          )}
          <Row label={t("bestiary.water")}>
            {t(`bestiary.habitats.${habitatOf(id)}`)}
          </Row>
        </dl>
      ) : (
        <div className="mt-5">
          <h3 className="text-lg">{t("bestiary.missingTitle")}</h3>
          <p className="mt-1 text-pretty">
            {t(isMine ? "bestiary.missingText" : "bestiary.missingOther")}
          </p>
        </div>
      )}
      <div className="mt-6 flex flex-col gap-4">
        {entry ? (
          <Button asChild>
            <Link href={href as Route}>{t("bestiary.open")}</Link>
          </Button>
        ) : (
          isMine && (
            <Button asChild>
              <Link href={`/log/catch?species=${id}`}>
                {t("trip.addCatch")}
              </Link>
            </Button>
          )
        )}
      </div>
    </>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="ruled-b relative flex items-baseline justify-between gap-4 py-2 before:bg-line last:before:hidden">
      <dt className="shrink-0 text-sm">{label}</dt>
      <dd className="min-w-0 text-right font-display font-semibold break-words">
        {children}
      </dd>
    </div>
  );
}
