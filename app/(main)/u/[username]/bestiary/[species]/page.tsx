import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { BackLink } from "@/components/back-link";
import { SpeciesSheet } from "@/components/species-sheet";
import { isSpeciesId } from "@/data/catalog";
import { getProfile } from "@/db/queries/users";
import { requireUser } from "@/lib/auth";

type Props = PageProps<"/u/[username]/bestiary/[species]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { species } = await params;
  const t = await getTranslations("species");
  return { title: isSpeciesId(species) ? t(species) : undefined };
}

export default async function UserSpeciesPage({ params, searchParams }: Props) {
  const user = await requireUser();
  const { username, species } = await params;
  const profile = await getProfile(username);
  if (!profile || !isSpeciesId(species)) notFound();
  if (profile.id === user.id) redirect(`/bestiary/${species}`);
  const t = await getTranslations("bestiary");
  const path = `/u/${profile.username}/bestiary` as const;

  return (
    <div className="mx-auto max-w-3xl">
      <BackLink href={path}>{t("titleOf", { name: profile.name })}</BackLink>
      <SpeciesSheet
        viewerId={user.id}
        ownerId={profile.id}
        speciesId={species}
        show={(await searchParams).show}
        path={`${path}/${species}`}
      />
    </div>
  );
}
