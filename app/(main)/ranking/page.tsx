import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";
import { getFormatter, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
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
      <PageHeader act="gavina:idle" title={t("title")} text={t("text")} />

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
          act="candil:empty"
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
          <ol className="mt-8 grid max-w-2xl grid-cols-3 items-end gap-3 lg:max-w-none">
            <li className="order-2">
              <Step row={rows[0]} className="h-32 bg-sun lg:h-52 2xl:h-80" />
            </li>
            <li className="order-1">
              <Step row={rows[1]} className="h-24 bg-gobul lg:h-40 2xl:h-60" />
            </li>
            <li className="order-3">
              <Step row={rows[2]} className="h-20 bg-coral lg:h-32 2xl:h-44" />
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

// A step of the podium with someone on top.
function Step({ row, className }: { row: RankingRow; className: string }) {
  const t = useTranslations("ranking");
  const format = useFormatter();
  return (
    <Link
      href={`/u/${row.username}`}
      className="group flex flex-col items-center text-center"
    >
      <UserAvatar
        user={row}
        className="size-16 text-2xl transition-transform group-hover:-translate-y-1 lg:size-20 lg:text-3xl"
      />
      <span className="mt-2 mb-3 line-clamp-2 px-1 leading-tight font-extrabold break-words">
        {row.name}
      </span>
      <span
        className={cn(
          "flex w-full flex-col items-center justify-center rounded-t-3xl border-[2.5px] border-b-0 border-deep text-deep",
          className,
        )}
      >
        <span className="font-display text-3xl font-semibold lg:text-5xl">
          <span className="sr-only">{t("position")} </span>
          {format.number(row.position)}
        </span>
        <span className="text-sm font-bold">
          {t("catches", { count: row.catches })}
        </span>
      </span>
    </Link>
  );
}
