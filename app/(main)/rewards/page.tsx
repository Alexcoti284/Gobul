import type { Metadata } from "next";
import { getTimeZone, getTranslations } from "next-intl/server";

import { Place } from "@/components/place";
import { StreakCard } from "@/components/streak-card";
import { getChests } from "@/db/queries/rewards";
import { requireUser } from "@/lib/auth";

import { ChestPanel } from "./chest-panel";
import { Closet } from "./closet";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("rewards"))("title") };
}

export default async function RewardsPage() {
  const user = await requireUser();
  const t = await getTranslations();
  const chests = await getChests(user.id, await getTimeZone());
  const { best } = chests.streak;

  return (
    <>
      <Place
        name="cave"
        act="cranc:idle"
        title={t("rewards.title")}
        text={t("rewards.text")}
      />
      <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_22rem] xl:gap-8">
        <ChestPanel chests={chests} />
        <StreakCard streak={chests.streak}>
          {best > 0 && (
            <p className="font-semibold">{t("streak.best", { count: best })}</p>
          )}
          <p>{t("streak.rule")}</p>
        </StreakCard>
      </div>
      <Closet owned={chests.owned} />
    </>
  );
}
