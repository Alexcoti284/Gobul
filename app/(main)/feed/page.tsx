import type { Metadata } from "next";
import Link from "next/link";
import { getNow, getTimeZone, getTranslations } from "next-intl/server";

import { BestiaryProgress } from "@/components/bestiary-progress";
import { ChestCard } from "@/components/chest-card";
import { EmptyState } from "@/components/empty-state";
import { FirstSteps } from "@/components/first-steps";
import { Lighthouse } from "@/components/lighthouse";
import { PageHeader } from "@/components/page-header";
import { Post } from "@/components/post";
import { RankingRows } from "@/components/ranking-rows";
import { ShowMore } from "@/components/show-more";
import { StreakAdvice, StreakCard } from "@/components/streak-card";
import { Tabs } from "@/components/tabs";
import { Button } from "@/components/ui/button";
import { whoOf } from "@/data/rewards";
import { getSpeciesCounts } from "@/db/queries/bestiary";
import { getFeed } from "@/db/queries/feed";
import { getRanking } from "@/db/queries/ranking";
import { getChests } from "@/db/queries/rewards";
import { getFirstSteps } from "@/db/queries/users";
import { requireUser } from "@/lib/auth";
import { currentMonth } from "@/lib/months";

const PAGE = 20;
const NEW = 30 * 86_400_000; // ms that someone is new

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("nav"))("home") };
}

// Whoever has nothing of their own to see yet starts with what everyone shares.
async function getPosts(
  viewerId: string,
  tab: string | string[] | undefined,
  limit: number,
) {
  const everyone = tab === "everyone";
  const posts = await getFeed(viewerId, { onlyFollowing: !everyone, limit });
  if (tab || posts.length > 0) return { posts, everyone };
  return {
    posts: await getFeed(viewerId, { onlyFollowing: false, limit }),
    everyone: true,
  };
}

export default async function FeedPage({ searchParams }: PageProps<"/feed">) {
  const user = await requireUser();
  const t = await getTranslations();
  const { tab, show: requested } = await searchParams;
  const show = Math.min(Number(requested) || PAGE, 400);
  const now = await getNow();
  const isNew = now.getTime() - user.createdAt.getTime() < NEW;

  const [{ posts, everyone }, counts, ranking, chests, steps] =
    await Promise.all([
      getPosts(user.id, tab, show + 1),
      getSpeciesCounts(user.id, user.id),
      getRanking(user.id, currentMonth()),
      getChests(user.id, await getTimeZone()),
      isNew && getFirstSteps(user.id),
    ]);

  return (
    <>
      <PageHeader
        act={`${whoOf(user.skin)}:idle`}
        title={t("feed.hello", { name: user.name })}
      />

      {steps && Object.values(steps).includes(false) && (
        <div className="mt-6">
          <FirstSteps done={steps} />
        </div>
      )}

      <div className="mt-6 gap-8 lg:grid lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start xl:grid-cols-[minmax(0,1fr)_22rem] xl:gap-10">
        {/* On phones, the streak and the chests in short. */}
        <div className="mb-6 flex flex-col gap-3 lg:hidden">
          <Link href="/rewards" className="flex card items-center gap-3 p-3">
            <Lighthouse isLit={chests.streak.weeks > 0} className="size-14" />
            <span className="min-w-0 flex-1">
              <span className="block font-display text-lg leading-tight font-semibold">
                {chests.streak.weeks > 0
                  ? `${chests.streak.weeks} ${t("streak.weeks", { count: chests.streak.weeks })}`
                  : t("streak.off")}
              </span>
              <span className="block text-sm text-pretty text-soft">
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
              {
                href: "/feed?tab=following",
                label: t("feed.following"),
                active: !everyone,
              },
              {
                href: "/feed?tab=everyone",
                label: t("feed.everyone"),
                active: everyone,
              },
            ]}
          />

          {posts.length === 0 ? (
            <EmptyState
              act="gavina:empty"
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
            <ul className="mt-5 grid grid-cols-1 gap-5 lg:tiles-112">
              {posts.slice(0, show).map((post) => (
                <li key={post.id}>
                  <Post post={post} now={now} />
                </li>
              ))}
            </ul>
          )}
          {posts.length > show && (
            <ShowMore
              href={`/feed?tab=${everyone ? "everyone" : "following"}&show=${show + PAGE}`}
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
                <h2 className="text-lg">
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
