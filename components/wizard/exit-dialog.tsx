"use client";

import type { Route } from "next";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { Character } from "@/components/character";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent } from "@/components/ui/dialog";

type ExitDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  exitHref: Route;
};

export function ExitDialog({ open, onOpenChange, exitHref }: ExitDialogProps) {
  const t = useTranslations("wizard");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={t("exitTitle")}
        description={t("exitText")}
        image={<Character act="cranc:empty" className="-mt-4 size-36" />}
      >
        <div className="flex flex-col gap-4">
          <DialogClose asChild>
            <Button size="lg">{t("keepGoing")}</Button>
          </DialogClose>
          <Button size="lg" variant="ghost" asChild>
            <Link href={exitHref}>{t("discard")}</Link>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
