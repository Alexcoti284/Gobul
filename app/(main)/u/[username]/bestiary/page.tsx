import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { BackLink } from "@/components/back-link";
import { Bestiary } from "@/components/bestiary";
import { getBestiary } from "@/db/queries/bestiary";
import { getProfile } from "@/db/queries/users";
import { requireUser } from "@/lib/auth";

type Props = PageProps<"/u/[username]/bestiary">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const profile = await getProfile((await params).username);
  const t = await getTranslations("bestiary");
  return { title: profile ? t("titleOf", { name: profile.name }) : undefined };
}

export default async function UserBestiaryPage({ params }: Props) {
  const user = await requireUser();
  const profile = await getProfile((await params).username);
  if (!profile) notFound();
  if (profile.id === user.id) redirect("/bestiary");
  const t = await getTranslations("bestiary");

  return (
    <>
      <BackLink href={`/u/${profile.username}`}>{profile.name}</BackLink>
      <h1 className="mt-1 text-3xl break-words lg:text-4xl">
        {t("titleOf", { name: profile.name })}
      </h1>
      <p className="mt-1 text-soft">{t("onlyPublic")}</p>
      <Bestiary
        entries={await getBestiary(user.id, profile.id)}
        basePath={`/u/${profile.username}/bestiary`}
      />
    </>
  );
}
