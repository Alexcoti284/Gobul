"use client";

import { X } from "lucide-react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";

import { openChestAction, wearAction } from "@/actions/rewards";
import type { Item } from "@/data/rewards";

import { Celebration } from "./celebration";
import { Character } from "./character";
import { Letters } from "./letters";
import { says } from "./notice";
import { Button } from "./ui/button";

type ChestDialogProps = {
  chest: number; // the number of the first one to be opened
  waiting: number; // how many there are, that one included
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPrize?: (prize: Item) => void;
};

/** A chest, from the moment it shakes until its prize is put away. */
export function ChestDialog({
  open,
  onOpenChange,
  ...opening
}: ChestDialogProps) {
  const t = useTranslations("common");
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Content
          data-theme="dark"
          aria-describedby={undefined}
          className="fixed inset-0 isolate z-50 flex flex-col items-center justify-center overflow-x-hidden overflow-y-auto bg-navy p-5 text-center text-white outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0"
        >
          <Opening {...opening} onClose={() => onOpenChange(false)} />
          <DialogPrimitive.Close
            aria-label={t("close")}
            className="absolute top-4 right-4 flex size-12 cursor-pointer items-center justify-center rounded-full text-soft hover:bg-white/10"
          >
            <X className="size-6" strokeWidth={3} />
          </DialogPrimitive.Close>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const SHAKES = 1300; // ms that the chest makes you wait, at least
const LID = 550; // ms until the lid is up

function Opening({
  chest,
  waiting,
  onPrize,
  onClose,
}: Omit<ChestDialogProps, "open" | "onOpenChange"> & { onClose: () => void }) {
  const t = useTranslations();
  const router = useRouter();
  const [current, setCurrent] = useState(chest);
  const [prize, setPrize] = useState<Item>();
  const [isOut, setIsOut] = useState(false);
  const [isWearing, startWearing] = useTransition();

  // What to do with the answer, without opening the chest again for it.
  const settle = useRef((_: Awaited<ReturnType<typeof openChestAction>>) => {});
  useEffect(() => {
    settle.current = (result) => {
      if (!result.ok) {
        onClose();
        toast.error(t(`errors.${result.error}`));
        return;
      }
      setPrize(result.data);
      onPrize?.(result.data);
      router.refresh();
    };
  });

  useEffect(() => {
    let isGone = false;
    async function openIt() {
      const [result] = await Promise.all([
        openChestAction(current),
        wait(SHAKES),
      ]);
      if (isGone) return;
      settle.current(result);
      await wait(LID);
      if (!isGone) setIsOut(result.ok);
    }
    void openIt();
    return () => {
      isGone = true;
    };
  }, [current]);

  // The page behind takes a moment to know that this one is already open.
  const isUpToDate = chest !== current;
  const canOpenMore = (isUpToDate ? waiting : waiting - 1) > 0;

  function next() {
    setPrize(undefined);
    setIsOut(false);
    setCurrent(chest);
  }

  const putOn = () =>
    startWearing(async () => {
      const result = await wearAction(prize!);
      if (!result.ok) {
        toast.error(t(`errors.${result.error}`));
        return;
      }
      onClose();
      says(t("rewards.wearDone"), "gobul:cheer");
    });

  return (
    <>
      <div className="relative isolate shrink-0">
        {isOut && <Celebration />}
        <Character
          key={`chest-${!prize}`}
          act={prize ? "chest:open" : "chest:ready"}
          className="mx-auto mt-24 size-64 sm:size-72"
        />
        {isOut && (
          // eslint-disable-next-line @next/next/no-img-element -- already small
          <img
            src={`/art/alone/${prize}.webp`}
            alt=""
            className="absolute inset-x-0 -top-8 mx-auto size-52 animate-fly sm:size-60"
          />
        )}
        <Character
          key={`cranc-${isOut}`}
          act={isOut ? "cranc:cheer" : "cranc:idle"}
          className="absolute -right-14 bottom-0 size-32 max-xs:-right-6"
        />
      </div>

      <div className="flex min-h-76 w-full max-w-sm shrink-0 flex-col items-center">
        <div role="status">
          <p className="mt-3 font-semibold text-soft">
            {t(isOut ? "rewards.won" : "rewards.opening")}
          </p>
          <DialogPrimitive.Title className="font-display text-4xl font-bold">
            {isOut && prize ? (
              <Letters key={prize} step={28}>
                {t(`items.${prize}`)}
              </Letters>
            ) : (
              <span className="sr-only">{t("rewards.title")}</span>
            )}
          </DialogPrimitive.Title>
        </div>
        {isOut && (
          <div className="mt-6 flex w-full animate-rise flex-col gap-4 [animation-delay:500ms]">
            <Button size="lg" disabled={isWearing} onClick={putOn}>
              {t("rewards.wear")}
            </Button>
            {canOpenMore && (
              <Button
                size="lg"
                variant="secondary"
                disabled={!isUpToDate}
                onClick={next}
              >
                {t("rewards.another")}
              </Button>
            )}
            <Button variant="ghost" onClick={onClose}>
              {t("rewards.keep")}
            </Button>
          </div>
        )}
      </div>
    </>
  );
}
