"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import { Chest } from "@/components/chest";
import { NextChest } from "@/components/chest-card";
import { ChestDialog } from "@/components/chest-dialog";
import { Button } from "@/components/ui/button";
import { prizes } from "@/data/rewards";
import type { Chests } from "@/db/queries/rewards";

// The chests that are waiting or, without any, how far the next one is. It
// follows its own width: next to the streak, a wider window leaves it less room.
export function ChestPanel({ chests }: { chests: Chests }) {
  const t = useTranslations("rewards");
  const [isOpen, setIsOpen] = useState(false);
  const { owned, waiting } = chests;
  const isComplete = owned.length === prizes.length;

  return (
    <div className="@container h-full">
      {waiting > 0 ? (
        <section className="flex h-full flex-col items-center justify-center rounded-sheet border-2 border-deep bg-sun px-5 py-7 text-center text-deep @lg:flex-row @lg:gap-6 @lg:py-4 @lg:pr-8 @lg:text-left">
          <Chest className="mb-4 size-40 @lg:mb-0 @2xl:size-48" />
          <div>
            <h2 className="mb-5 text-2xl leading-tight @lg:text-3xl">
              {t("ready", { count: waiting })}
            </h2>
            <Button variant="dark" size="lg" onClick={() => setIsOpen(true)}>
              {t("open")}
            </Button>
          </div>
        </section>
      ) : (
        <section className="flex h-full card items-center gap-5 p-5 @lg:gap-8 @lg:p-8">
          <Chest isStill className="size-24 @lg:size-32" />
          <div className="min-w-0 flex-1">
            <h2 className="mb-1 text-2xl leading-tight">
              {t(isComplete ? "complete" : "next")}
            </h2>
            {isComplete ? (
              <p className="text-pretty text-soft">{t("completeText")}</p>
            ) : (
              <NextChest chests={chests} />
            )}
          </div>
        </section>
      )}
      <ChestDialog
        chest={owned.length + 1}
        waiting={waiting}
        open={isOpen}
        onOpenChange={setIsOpen}
      />
    </div>
  );
}
