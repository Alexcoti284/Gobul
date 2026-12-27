import Link from "next/link";
import { useTranslations } from "next-intl";

import { CATCHES_PER_CHEST, prizes, WEEKS_PER_CHEST } from "@/data/rewards";
import type { Chests } from "@/db/queries/rewards";
import { cn } from "@/lib/utils";

import { Chest } from "./chest";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";

type ChestCardProps = { chests: Chests; className?: string };

/** How far the next chest is, in catches or in weeks. */
export function NextChest({ chests }: { chests: Chests }) {
  const t = useTranslations("rewards");
  const { caught, streak } = chests;
  if (caught === 0) return t("first");

  const done = caught % CATCHES_PER_CHEST;
  const left = t("left", { count: CATCHES_PER_CHEST - done });
  // Only while the streak in course is also the best one does it bring more.
  const weeks = WEEKS_PER_CHEST - (streak.best % WEEKS_PER_CHEST);
  return (
    <>
      <span className="block font-bold">{left}</span>
      <Progress
        value={(done / CATCHES_PER_CHEST) * 100}
        label={left}
        className="my-2"
      />
      {streak.weeks === streak.best && (
        <span className="block text-sm text-soft">
          {t("byStreak", { count: weeks })}
        </span>
      )}
    </>
  );
}

// The chests of your own, on the way to them.
export function ChestCard({ chests, className }: ChestCardProps) {
  const t = useTranslations("rewards");
  const { owned, waiting } = chests;
  const isComplete = owned.length === prizes.length;

  if (waiting > 0) {
    return (
      <section
        className={cn(
          "flex items-center gap-3 rounded-sheet border-2 border-deep bg-sun p-4 text-deep",
          className,
        )}
      >
        <Chest className="-mt-1 size-24" />
        <div className="min-w-0 flex-1">
          <h2 className="mb-3 text-lg leading-tight">
            {t("ready", { count: waiting })}
          </h2>
          <Button variant="dark" size="sm" asChild>
            <Link href="/rewards">{t("open")}</Link>
          </Button>
        </div>
      </section>
    );
  }
  return (
    <Link href="/rewards" className={cn("flex card gap-4 p-4", className)}>
      <Chest isStill className="size-16" />
      <span className="min-w-0 flex-1">
        <span className="block font-display text-lg leading-tight font-semibold">
          {t(isComplete ? "complete" : "next")}
        </span>
        {isComplete ? (
          <span className="mt-1 block text-sm text-pretty text-soft">
            {t("completeText")}
          </span>
        ) : (
          <NextChest chests={chests} />
        )}
      </span>
    </Link>
  );
}
