import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { Bestiary } from "@/components/bestiary";
import { PageHeader } from "@/components/page-header";
import { getBestiary } from "@/db/queries/bestiary";
import { requireUser } from "@/lib/auth";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("bestiary"))("title") };
}

export default async function BestiaryPage() {
  const user = await requireUser();
  const t = await getTranslations("bestiary");

  return (
    <>
      <PageHeader act="gobul:idle" title={t("title")} text={t("text")} />
      <Bestiary
        entries={await getBestiary(user.id, user.id)}
        basePath="/bestiary"
        isMine
      />
    </>
  );
}
