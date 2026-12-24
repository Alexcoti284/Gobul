import { useFormatter, useTranslations } from "next-intl";
import type { ReactNode } from "react";

import type { Streak } from "@/lib/streak";
import { cn } from "@/lib/utils";

import { Icon } from "./icon";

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
    <section
      className={cn(
        "relative isolate overflow-hidden rounded-3xl bg-navy p-5 text-white",
        className,
      )}
    >
      {isLit && <Beam />}
      <div className="flex items-end gap-3">
        <Icon
          name={isLit ? "streak" : "streakOff"}
          className="-my-1 -ml-2 size-28"
        />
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
        <div className="mt-3 flex flex-col gap-2 text-sm text-pretty text-white/85">
          <p>
            <StreakAdvice streak={streak} />
          </p>
          {children}
        </div>
      )}
    </section>
  );
}

// The light of the lamp, in two flat facets.
function Beam() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 320 120"
      preserveAspectRatio="xMinYMin slice"
      className="absolute inset-x-0 top-0 -z-10 h-32 w-full"
    >
      <path className="fill-sun/20" d="M66 38 330-34V44Z" />
      <path className="fill-sun/12" d="M66 38 330 44V96Z" />
      <path className="fill-sun/14" d="M66 38-10 10V56Z" />
    </svg>
  );
}

/** The last eight weeks, one stone for each. */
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
        <li key={week} className="h-7 flex-1">
          <svg
            aria-hidden
            viewBox="0 0 28 28"
            preserveAspectRatio="none"
            className="size-full"
          >
            <path
              className={fished ? "fill-sun" : "fill-navy-2"}
              d="M7 1h14l6 9-5 17H6L1 10Z"
            />
            <path
              className={fished ? "fill-white/45" : "fill-white/10"}
              d="M7 1h14l-7 9Z"
            />
            <path
              className={fished ? "fill-sun-edge/55" : "fill-shade/40"}
              d="M27 10 22 27l-8-17Z"
            />
            {i === 7 && !fished && (
              <path
                className="fill-none stroke-sun"
                strokeWidth="2"
                strokeDasharray="4 3"
                d="M7.5 2h13l5.2 8.2L21.300 26H6.700L2.300 10.200Z"
              />
            )}
          </svg>
          <span className="sr-only">
            {t(fished ? "fished" : "free", { date: date(week) })}
          </span>
        </li>
      ))}
    </ol>
  );
}
