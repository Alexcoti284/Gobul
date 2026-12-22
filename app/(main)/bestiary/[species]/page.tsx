import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { BackLink } from "@/components/back-link";
import { SpeciesSheet } from "@/components/species-sheet";
import { isSpeciesId } from "@/data/catalog";
import { requireUser } from "@/lib/auth";

type Props = PageProps<"/bestiary/[species]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { species } = await params;
  const t = await getTranslations("species");
  return { title: isSpeciesId(species) ? t(species) : undefined };
}

export default async function SpeciesPage({ params, searchParams }: Props) {
  const user = await requireUser();
  const { species } = await params;
  if (!isSpeciesId(species)) notFound();
  const t = await getTranslations("bestiary");

  return (
    <div className="mx-auto max-w-3xl">
      <BackLink href="/bestiary">{t("title")}</BackLink>
      <SpeciesSheet
        viewerId={user.id}
        ownerId={user.id}
        speciesId={species}
        show={(await searchParams).show}
        path={`/bestiary/${species}`}
      />
    </div>
  );
}
