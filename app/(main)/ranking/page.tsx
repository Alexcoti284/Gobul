import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";
import { getFormatter, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { EmptyState } from "@/components/empty-state";
import { Icon } from "@/components/icon";
import { Place } from "@/components/place";
import { RankingRows } from "@/components/ranking-rows";
import { UserAvatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { getRanking, type RankingRow } from "@/db/queries/ranking";
import { requireUser } from "@/lib/auth";
import { addMonths, currentMonth, isMonth, middleOf } from "@/lib/months";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("ranking"))("title") };
}

export default async function RankingPage({
  searchParams,
}: PageProps<"/ranking">) {
  const user = await requireUser();
  const t = await getTranslations("ranking");
  const format = await getFormatter();
  const { month: requested } = await searchParams;
  const latest = currentMonth();
  const month = isMonth(requested) && requested < latest ? requested : latest;
  const rows = await getRanking(user.id, month);
  // Shared places have no steps of their own, so the podium needs three winners.
  const hasPodium =
    rows.length >= 3 &&
    rows.slice(0, 3).every((row, i) => row.position === i + 1);
  const rest = hasPodium ? rows.slice(3) : rows;

  return (
    <>
      <Place
        name="podium"
        act="cranc:idle"
        title={t("title")}
        text={t("text")}
      />

      <div className="mt-6 flex items-center justify-between gap-3 sm:justify-start">
        <MonthLink month={addMonths(month, -1)} label={t("previous")}>
          <ChevronLeft aria-hidden strokeWidth={3} />
        </MonthLink>
        <h2 className="text-center text-xl first-letter:uppercase sm:min-w-52">
          {format.dateTime(middleOf(month), {
            month: "long",
            year: "numeric",
          })}
        </h2>
        {month < latest ? (
          <MonthLink month={addMonths(month, 1)} label={t("next")}>
            <ChevronRight aria-hidden strokeWidth={3} />
          </MonthLink>
        ) : (
          <span className="size-11" />
        )}
      </div>

      {rows.length === 0 && (
        <EmptyState
          act="cranc:sleep"
          title={t("emptyTitle")}
          text={t("emptyText")}
        />
      )}
      <div
        className={cn(
          "gap-10 lg:items-start",
          hasPodium &&
            rest.length > 0 &&
            "lg:grid lg:grid-cols-[1.15fr_minmax(0,1fr)]",
        )}
      >
        {hasPodium && (
          <ol className="mt-8 grid max-w-2xl grid-cols-3 items-end">
            <li className="order-2">
              <Step
                row={rows[0]}
                medal="gold"
                className="h-40 text-sun lg:h-64"
              />
            </li>
            <li className="order-1">
              <Step
                row={rows[1]}
                medal="silver"
                className="h-30 text-sea-2 lg:h-48"
              />
            </li>
            <li className="order-3">
              <Step
                row={rows[2]}
                medal="bronze"
                className="h-24 text-coral lg:h-36"
              />
            </li>
          </ol>
        )}
        {rest.length > 0 && (
          <div className="mt-6 lg:mt-8">
            <RankingRows rows={rest} viewerId={user.id} />
          </div>
        )}
      </div>
    </>
  );
}

function MonthLink({
  month,
  label,
  children,
}: {
  month: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <Button variant="secondary" size="icon" asChild>
      <Link href={`/ranking?month=${month}`} aria-label={label} scroll={false}>
        {children}
      </Link>
    </Button>
  );
}

// A block of stone with someone on top. Its colour is that of the text.
function Step({
  row,
  medal,
  className,
}: {
  row: RankingRow;
  medal: "gold" | "silver" | "bronze";
  className: string;
}) {
  const t = useTranslations("ranking");
  const format = useFormatter();
  return (
    <Link
      href={`/u/${row.username}`}
      className="group flex flex-col items-center rounded-t-3xl text-center"
    >
      <UserAvatar
        user={row}
        className="size-16 border-4 border-card text-2xl transition-transform group-hover:-translate-y-1 lg:size-24 lg:text-4xl"
      />
      <span className="mt-1.5 mb-2 line-clamp-2 px-1 leading-tight font-bold break-words">
        {row.name}
      </span>
      <span
        className={cn(
          "relative isolate flex w-full flex-col items-center justify-end pb-4 lg:pb-7",
          className,
        )}
      >
        <svg
          aria-hidden
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 -z-10 size-full"
        >
          <path className="fill-current" d="M0 14 12 0H88L100 14V100H0Z" />
          <path className="fill-white/35" d="M0 14 12 0H88L100 14Z" />
          <path className="fill-white/14" d="M0 14H34L18 100H0Z" />
          <path className="fill-deep/9" d="M66 14H100V100H78Z" />
        </svg>
        <Icon name={medal} className="size-14 lg:size-24" />
        <span className="font-semibold text-deep">
          <span className="sr-only">
            {t("position")} {format.number(row.position)}{" "}
          </span>
          {t("catches", { count: row.catches })}
        </span>
      </span>
    </Link>
  );
}
