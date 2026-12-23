import type { Metadata } from "next";
import Link from "next/link";
import { getNow, getTranslations } from "next-intl/server";

import { BestiaryProgress } from "@/components/bestiary-progress";
import { EmptyState } from "@/components/empty-state";
import { Post } from "@/components/post";
import { RankingRows } from "@/components/ranking-rows";
import { ShowMore } from "@/components/show-more";
import { Tabs } from "@/components/tabs";
import { Button } from "@/components/ui/button";
import { getSpeciesCounts } from "@/db/queries/bestiary";
import { getFeed } from "@/db/queries/feed";
import { getRanking } from "@/db/queries/ranking";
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

  const [posts, counts, ranking] = await Promise.all([
    getFeed(user.id, { onlyFollowing: !everyone, limit: show + 1 }),
    getSpeciesCounts(user.id, user.id),
    getRanking(user.id, currentMonth()),
  ]);
  const now = await getNow();

  return (
    <div className="gap-8 lg:grid lg:grid-cols-[minmax(0,1fr)_16rem] xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="mx-auto w-full max-w-2xl lg:mx-0 lg:max-w-none">
        <h1 className="mb-4 text-3xl">{t("nav.home")}</h1>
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
        <div className="sticky top-10 flex flex-col gap-5">
          <BestiaryProgress counts={counts} href="/bestiary" />
          {ranking.length > 0 && (
            <section className="rounded-3xl border-2 border-sand-2 bg-card p-4">
              <h2 className="text-lg">
                <Link href="/ranking" className="rounded-lg">
                  {t("ranking.thisMonth")}
                </Link>
              </h2>
              <RankingRows rows={ranking.slice(0, 5)} viewerId={user.id} />
            </section>
          )}
        </div>
      </aside>
    </div>
  );
}
