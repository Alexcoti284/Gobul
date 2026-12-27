"use client";

import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";

import { Character } from "@/components/character";
import type { Who } from "@/data/characters";

// The rest belong to Gobul.
const hosts: Record<string, Who> = {
  people: "gavina",
  ranking: "gavina",
  trips: "rumbo",
  spots: "candil",
  gear: "rumbo",
  rewards: "cranc",
  settings: "cranc",
};

// Whoever takes care of a section keeps you company while it arrives.
export default function Loading() {
  const t = useTranslations("common");
  const section = usePathname().split("/")[1];
  return (
    <div
      role="status"
      className="flex min-h-[60dvh] flex-col items-center justify-center"
    >
      <Character
        act={`${hosts[section] ?? "gobul"}:wait`}
        className="size-32"
      />
      <span className="sr-only">{t("loading")}</span>
    </div>
  );
}
