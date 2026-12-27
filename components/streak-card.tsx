import { useFormatter, useTranslations } from "next-intl";
import type { ReactNode } from "react";

import type { Streak } from "@/lib/streak";
import { cn } from "@/lib/utils";

import { Lighthouse } from "./lighthouse";

type StreakCardProps = {
  streak: Streak;
  isMine?: boolean;
  className?: string;
  children?: ReactNode; // more to say about it
};

/** What to do about the streak this week. */
export function StreakAdvice({ streak }: { streak: Streak }) {
  const t = useTranslations("streak");
  if (streak.weeks === 0) return t("offText");
  if (streak.fishedThisWeek) return t("done");
  return t(streak.lastChance ? "lastChance" : "pending");
}

// A lighthouse that stays lit while someone keeps going fishing.
export function StreakCard({
  streak,
  isMine = true,
  className,
  children,
}: StreakCardProps) {
  const t = useTranslations("streak");
  const format = useFormatter();
  const isLit = streak.weeks > 0;

  return (
    <section className={cn("card p-5", className)}>
      <div className="flex items-end gap-3">
        <Lighthouse isLit={isLit} className="-ml-2" />
        <h2 className="min-w-0 flex-1 pb-1 text-xl leading-tight">
          {isLit ? (
            <>
              <span className="block text-6xl leading-none">
                {format.number(streak.weeks)}
              </span>{" "}
              {t("weeks", { count: streak.weeks })}
            </>
          ) : (
            t("off")
          )}
        </h2>
      </div>
      <StreakWeeks streak={streak} className="mt-4" />
      {isMine && (
        <div className="mt-3 flex flex-col gap-2 text-sm text-pretty text-soft">
          <p>
            <StreakAdvice streak={streak} />
          </p>
          {children}
        </div>
      )}
    </section>
  );
}

/** The last eight weeks, one bubble for each. */
export function StreakWeeks({ streak, className }: StreakCardProps) {
  const t = useTranslations("streak");
  const format = useFormatter();
  const date = (week: string) =>
    format.dateTime(new Date(`${week}T12:00Z`), {
      day: "numeric",
      month: "long",
      timeZone: "UTC",
    });

  return (
    <ol aria-label={t("recent")} className={cn("flex gap-1.5", className)}>
      {streak.recent.map(({ week, fished }, i) => (
        <li key={week} className="h-4 flex-1">
          <span
            aria-hidden
            className={cn(
              "block size-full rounded-full border-2",
              fished ? "border-deep bg-sun" : "border-edge",
              i === 7 && !fished && "border-dashed border-sun-dark",
            )}
          />
          <span className="sr-only">
            {t(fished ? "fished" : "free", { date: date(week) })}
          </span>
        </li>
      ))}
    </ol>
  );
}
