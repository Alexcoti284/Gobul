import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";
import { getFormatter, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { EmptyState } from "@/components/empty-state";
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

  return (
    <div className="mx-auto max-w-2xl lg:max-w-none">
      <div className="gap-6 lg:flex lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl">{t("title")}</h1>
          <p className="mt-1 text-soft">{t("text")}</p>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 lg:mt-0 lg:min-w-80">
          <MonthLink month={addMonths(month, -1)} label={t("previous")}>
            <ChevronLeft aria-hidden strokeWidth={3} />
          </MonthLink>
          <h2 className="text-center text-xl first-letter:uppercase">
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
      </div>

      {rows.length === 0 && (
        <EmptyState title={t("emptyTitle")} text={t("emptyText")} />
      )}
      <div
        className={cn(
          "gap-10 lg:items-end",
          hasPodium && rows.length > 3 && "lg:grid lg:grid-cols-[1.2fr_1fr]",
        )}
      >
        {hasPodium && (
          <ol className="mt-8 grid grid-cols-3 items-end gap-3 lg:gap-5">
            <li className="order-2">
              <Step row={rows[0]} className="h-32 bg-sun text-deep lg:h-56" />
            </li>
            <li className="order-1">
              <Step row={rows[1]} className="h-24 bg-sea-2 lg:h-40" />
            </li>
            <li className="order-3">
              <Step row={rows[2]} className="h-20 bg-coral text-deep lg:h-28" />
            </li>
          </ol>
        )}
        <div className="mt-6">
          <RankingRows
            rows={hasPodium ? rows.slice(3) : rows}
            viewerId={user.id}
          />
        </div>
      </div>
    </div>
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

function Step({ row, className }: { row: RankingRow; className: string }) {
  const t = useTranslations("ranking");
  const format = useFormatter();
  return (
    <Link
      href={`/u/${row.username}`}
      className="flex flex-col items-center rounded-t-3xl text-center"
    >
      <UserAvatar
        user={row}
        className="size-16 text-2xl lg:size-24 lg:text-4xl"
      />
      <span className="mt-2 mb-3 line-clamp-2 leading-tight font-extrabold break-words">
        {row.name}
      </span>
      <span
        className={`flex w-full flex-col items-center justify-center rounded-t-3xl ${className}`}
      >
        <span className="font-display text-3xl font-semibold">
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
