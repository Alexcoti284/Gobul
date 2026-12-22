import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { Bestiary } from "@/components/bestiary";
import { getSpeciesCounts } from "@/db/queries/bestiary";
import { requireUser } from "@/lib/auth";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("bestiary"))("title") };
}

export default async function BestiaryPage() {
  const user = await requireUser();
  const t = await getTranslations("bestiary");

  return (
    <>
      <h1 className="text-3xl">{t("title")}</h1>
      <Bestiary
        counts={await getSpeciesCounts(user.id, user.id)}
        basePath="/bestiary"
      />
    </>
  );
}
