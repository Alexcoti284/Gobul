"use client";

import { Search } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";

import { inputClass } from "@/components/ui/input";
import { EmptyState } from "@/components/empty-state";
import { Pill } from "@/components/pill";
import { SpeciesArt } from "@/components/species-art";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  habitatOf,
  scientificName,
  speciesIds,
  type SpeciesId,
} from "@/data/catalog";
import type { SpeciesCounts } from "@/db/queries/bestiary";
import { matchesSearch } from "@/lib/search";
import { cn } from "@/lib/utils";

type BestiaryProps = { counts: SpeciesCounts; basePath: string };

const statuses = ["all", "caught", "missing"] as const;
const habitats = ["all", "sea", "fresh"] as const;

export function Bestiary({ counts, basePath }: BestiaryProps) {
  const t = useTranslations();
  const params = useSearchParams();
  // Kept in the address too, so coming back from a species finds them as left.
  const [filters, setFilters] = useState({
    q: params.get("q") ?? "",
    status: params.get("status") ?? "all",
    habitat: params.get("habitat") ?? "all",
  });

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
  const caught = speciesIds.filter((id) => counts[id]).length;
  const progress = t("bestiary.progress", { caught, total });
  const found = speciesIds.filter(
    (id) =>
      matchesSearch(filters.q, t(`species.${id}`), scientificName(id)) &&
      (filters.status === "all" ||
        !!counts[id] === (filters.status === "caught")) &&
      (filters.habitat === "all" || habitatOf(id) === filters.habitat),
  );

  return (
    <>
      <div className="mt-4 rounded-3xl border-2 border-sand-2 bg-card p-4">
        <p className="mb-2 font-extrabold">{progress}</p>
        <Progress value={(caught / total) * 100} label={progress} />
      </div>

      <search className="mt-5 flex flex-col gap-3 xl:flex-row xl:items-center xl:gap-6">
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

      <p role="status" className="sr-only">
        {t("bestiary.results", { count: found.length })}
      </p>
      {found.length === 0 ? (
        <EmptyState
          gesture="lost"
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
        <ul className="mt-6 grid grid-cols-3 gap-x-3 gap-y-5 sm:grid-cols-4 sm:gap-x-4 md:grid-cols-5 xl:grid-cols-7 xl:gap-y-7">
          {found.map((id) => (
            <Tile
              key={id}
              id={id}
              count={counts[id] ?? 0}
              href={`${basePath}/${id}` as Route}
            />
          ))}
        </ul>
      )}
    </>
  );
}

function Tile({
  id,
  count,
  href,
}: {
  id: SpeciesId;
  count: number;
  href: Route;
}) {
  const t = useTranslations();
  const format = useFormatter();

  return (
    <li>
      <Link href={href} className="group block rounded-3xl text-center">
        <span
          className={cn(
            "relative flex aspect-6/5 items-center justify-center pebble p-2 transition-transform group-hover:scale-105 sm:p-3",
            count > 0 ? "bg-turquoise-2" : "bg-sea-1",
          )}
        >
          <SpeciesArt id={id} silhouette={count === 0} className="sm:w-25" />
          {count > 0 && (
            <span
              aria-hidden
              className="absolute -right-0.5 -bottom-1 rounded-full border-3 border-paper bg-sun px-2 py-0.5 text-sm font-extrabold text-deep"
            >
              ×{format.number(count)}
            </span>
          )}
        </span>
        <span
          className={cn(
            "mt-2 block text-sm leading-tight font-extrabold break-words",
            count === 0 && "text-soft",
          )}
        >
          {t(`species.${id}`)}
        </span>
        <span className="sr-only">
          {count > 0 ? t("units.catches", { count }) : t("bestiary.notCaught")}
        </span>
      </Link>
    </li>
  );
}
