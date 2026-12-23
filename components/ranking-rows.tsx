import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";

import type { RankingRow } from "@/db/queries/ranking";
import { cn } from "@/lib/utils";

import { UserAvatar } from "./ui/avatar";

type RankingRowsProps = { rows: RankingRow[]; viewerId: string };

export function RankingRows({ rows, viewerId }: RankingRowsProps) {
  const t = useTranslations();
  const format = useFormatter();

  return (
    <ol className="mt-3 flex flex-col gap-1">
      {rows.map((row) => (
        <li key={row.id}>
          <Link
            href={`/u/${row.username}`}
            aria-current={row.id === viewerId ? "true" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-2xl px-2 py-2 hover:bg-sand-1",
              row.id === viewerId && "bg-turquoise-1 hover:bg-turquoise-1",
            )}
          >
            <span className="w-7 shrink-0 text-center font-display text-lg font-semibold text-turquoise-dark">
              <span className="sr-only">{t("ranking.position")} </span>
              {format.number(row.position)}
            </span>
            <UserAvatar user={row} />
            <span className="line-clamp-2 min-w-0 flex-1 leading-tight font-extrabold break-words">
              {row.name}
            </span>
            <span className="shrink-0 font-display text-lg font-semibold">
              <span aria-hidden>{format.number(row.catches)}</span>
              <span className="sr-only">
                {t("ranking.catches", { count: row.catches })}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
