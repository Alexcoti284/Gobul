import type { Metadata } from "next";
import { getTimeZone, getTranslations } from "next-intl/server";

import { Missions } from "@/components/missions";
import { PageHeader } from "@/components/page-header";
import { StreakCard } from "@/components/streak-card";
import { getBelongings, getChests } from "@/db/queries/rewards";
import { getFeats } from "@/db/queries/titles";
import { requireUser } from "@/lib/auth";

import { ChestPanel } from "./chest-panel";
import { Closet } from "./closet";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("rewards"))("title") };
}

export default async function RewardsPage() {
  const user = await requireUser();
  const t = await getTranslations();
  const timeZone = await getTimeZone();
  const [chests, belongings, feats] = await Promise.all([
    getChests(user.id, timeZone),
    getBelongings(user.id),
    getFeats(user.id, timeZone),
  ]);
  const { best } = chests.streak;

  return (
    <>
      <PageHeader
        act="cranc:idle"
        title={t("rewards.title")}
        text={t("rewards.text")}
      />
      <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-2 xl:grid-cols-3 xl:gap-8">
        <div className="lg:col-span-2 xl:col-span-1">
          <ChestPanel chests={chests} />
        </div>
        <StreakCard streak={chests.streak}>
          {best > 0 && (
            <p className="font-bold">{t("streak.best", { count: best })}</p>
          )}
          <p>{t("streak.rule")}</p>
        </StreakCard>
        <Missions feats={feats} />
      </div>
      <Closet look={user} belongings={belongings} feats={feats} />
    </>
  );
}
