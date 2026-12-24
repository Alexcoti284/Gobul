import type { Metadata } from "next";
import Link from "next/link";
import { getNow, getTimeZone, getTranslations } from "next-intl/server";

import { BestiaryProgress } from "@/components/bestiary-progress";
import { ChestCard } from "@/components/chest-card";
import { EmptyState } from "@/components/empty-state";
import { Icon } from "@/components/icon";
import { Place } from "@/components/place";
import { Post } from "@/components/post";
import { RankingRows } from "@/components/ranking-rows";
import { ShowMore } from "@/components/show-more";
import { StreakAdvice, StreakCard } from "@/components/streak-card";
import { Tabs } from "@/components/tabs";
import { Button } from "@/components/ui/button";
import { getSpeciesCounts } from "@/db/queries/bestiary";
import { getFeed } from "@/db/queries/feed";
import { getRanking } from "@/db/queries/ranking";
import { getChests } from "@/db/queries/rewards";
import { requireUser } from "@/lib/auth";
import { currentMonth } from "@/lib/months";

const PAGE = 20;

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("nav"))("home") };
}

export default async function FeedPage({ searchParams }: PageProps<"/feed">) {
  const user = await requireUser();
  const t = await getTranslations();
  const { tab, show: requested } = await searchParams;
  const everyone = tab === "everyone";
  const show = Math.min(Number(requested) || PAGE, 400);

  const [posts, counts, ranking, chests] = await Promise.all([
    getFeed(user.id, { onlyFollowing: !everyone, limit: show + 1 }),
    getSpeciesCounts(user.id, user.id),
    getRanking(user.id, currentMonth()),
    getChests(user.id, await getTimeZone()),
  ]);
  const now = await getNow();

  return (
    <>
      <Place
        name="bay"
        act="gobul:fish"
        title={t("feed.hello", { name: user.name })}
      />

      <div className="mt-6 gap-8 lg:grid lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start xl:grid-cols-[minmax(0,1fr)_22rem] xl:gap-10">
        {/* On phones, the streak and the chests in short. */}
        <div className="mb-6 flex flex-col gap-3 lg:hidden">
          <Link
            href="/rewards"
            className="flex items-center gap-3 rounded-3xl bg-navy p-3 text-white"
          >
            <Icon
              name={chests.streak.weeks > 0 ? "streak" : "streakOff"}
              className="size-12"
            />
            <span className="min-w-0 flex-1">
              <span className="block font-display text-lg leading-tight font-bold">
                {chests.streak.weeks > 0
                  ? `${chests.streak.weeks} ${t("streak.weeks", { count: chests.streak.weeks })}`
                  : t("streak.off")}
              </span>
              <span className="block text-sm text-pretty text-white/85">
                <StreakAdvice streak={chests.streak} />
              </span>
            </span>
          </Link>
          {chests.waiting > 0 && <ChestCard chests={chests} />}
        </div>

        <div className="mx-auto w-full max-w-2xl lg:mx-0 lg:max-w-none">
          <Tabs
            label={t("feed.tabs")}
            tabs={[
              { href: "/feed", label: t("feed.following"), active: !everyone },
              {
                href: "/feed?tab=everyone",
                label: t("feed.everyone"),
                active: everyone,
              },
            ]}
          />

          {posts.length === 0 ? (
            <EmptyState
              act="gavina:lost"
              title={t(everyone ? "feed.everyoneTitle" : "feed.emptyTitle")}
              text={t(everyone ? "feed.everyoneText" : "feed.emptyText")}
            >
              <Button asChild>
                {everyone ? (
                  <Link href="/log">{t("nav.log")}</Link>
                ) : (
                  <Link href="/people">{t("feed.find")}</Link>
                )}
              </Button>
            </EmptyState>
          ) : (
            <ul className="mt-5 flex flex-col gap-5">
              {posts.slice(0, show).map((post) => (
                <li key={post.id}>
                  <Post post={post} now={now} />
                </li>
              ))}
            </ul>
          )}
          {posts.length > show && (
            <ShowMore
              href={`/feed?${everyone ? "tab=everyone&" : ""}show=${show + PAGE}`}
            />
          )}
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-8 flex flex-col gap-4">
            <StreakCard streak={chests.streak} />
            <ChestCard chests={chests} />
            <BestiaryProgress counts={counts} href="/bestiary" />
            {ranking.length > 0 && (
              <section className="card p-4">
                <h2 className="flex items-center gap-2 text-lg">
                  <Icon name="ranking" />
                  <Link
                    href="/ranking"
                    className="rounded-lg hover:underline hover:underline-offset-4"
                  >
                    {t("ranking.thisMonth")}
                  </Link>
                </h2>
                <RankingRows rows={ranking.slice(0, 5)} viewerId={user.id} />
              </section>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}
