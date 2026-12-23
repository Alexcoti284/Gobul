"use client";

import { Search } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";

import { inputClass } from "@/components/ui/input";
import { SpeciesArt } from "@/components/species-art";
import { OptionCard } from "@/components/wizard/option-card";
import { scientificName, speciesIds, type SpeciesId } from "@/data/catalog";
import { matchesSearch } from "@/lib/search";

type SpeciesPickerProps = {
  counts: Partial<Record<SpeciesId, number>>;
  value: SpeciesId | "";
  onChange: (id: SpeciesId) => void;
};

export function SpeciesPicker({ counts, value, onChange }: SpeciesPickerProps) {
  const t = useTranslations();
  const locale = useLocale();
  const [query, setQuery] = useState("");

  const name = (id: SpeciesId) => t(`species.${id}`);
  // The usual ones first.
  const found = speciesIds
    .filter((id) => matchesSearch(query, name(id), scientificName(id)))
    .sort(
      (a, b) =>
        (counts[b] ?? 0) - (counts[a] ?? 0) ||
        name(a).localeCompare(name(b), locale),
    );

  return (
    <>
      <div className="relative">
        <Search
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-soft"
        />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          // Enter filters; it must not send the step.
          onKeyDown={(event) => {
            if (event.key === "Enter") event.preventDefault();
          }}
          placeholder={t("catchWizard.search")}
          aria-label={t("catchWizard.search")}
          className={`${inputClass} pl-12`}
        />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {found.map((id) => (
          <OptionCard
            key={id}
            name="species"
            checked={value === id}
            onChange={() => onChange(id)}
            className="flex-col justify-end gap-2 p-3 text-center text-base leading-tight"
          >
            <SpeciesArt id={id} className="lg:w-37.5" />
            {name(id)}
          </OptionCard>
        ))}
      </div>
      {found.length === 0 && (
        <p role="status" className="py-8 text-center text-soft">
          {t("catchWizard.noMatch")}
        </p>
      )}
    </>
  );
}
