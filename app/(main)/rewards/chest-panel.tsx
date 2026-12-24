"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import { Character } from "@/components/character";
import { NextChest } from "@/components/chest-card";
import { ChestDialog } from "@/components/chest-dialog";
import { Icon } from "@/components/icon";
import { Button } from "@/components/ui/button";
import { prizes } from "@/data/rewards";
import type { Chests } from "@/db/queries/rewards";

// The chests that are waiting or, without any, how far the next one is.
export function ChestPanel({ chests }: { chests: Chests }) {
  const t = useTranslations("rewards");
  const [isOpen, setIsOpen] = useState(false);
  const { owned, waiting } = chests;
  const isComplete = owned.length === prizes.length;

  return (
    <>
      {waiting > 0 ? (
        <section className="flex flex-col items-center overflow-hidden rounded-3xl bg-sun faceted px-5 pb-7 text-center text-deep sm:flex-row sm:gap-6 sm:py-4 sm:pr-8 sm:text-left">
          <Character
            act="chest:ready"
            className="-mt-8 mb-3 size-56 sm:my-0 lg:-mt-6 lg:size-72"
          />
          <div>
            <h2 className="mb-5 text-2xl leading-tight sm:text-3xl">
              {t("ready", { count: waiting })}
            </h2>
            <Button variant="dark" size="lg" onClick={() => setIsOpen(true)}>
              {t("open")}
            </Button>
          </div>
        </section>
      ) : (
        <section className="flex items-center gap-5 card p-5 sm:gap-8 sm:p-8">
          <Icon name="chest" className="size-24 sm:size-40" />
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
    </>
  );
}
