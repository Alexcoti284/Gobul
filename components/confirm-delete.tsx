"use client";

import { Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTransition } from "react";
import { toast } from "sonner";

import { Character } from "@/components/character";
import { says } from "@/components/notice";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { Result } from "@/lib/action";

type ConfirmDeleteProps = {
  label: string;
  title: string;
  text: string;
  quiet?: boolean; // for lists, where a red button on each row would shout
  action: () => Promise<Result>;
};

export function ConfirmDelete({
  label,
  title,
  text,
  quiet,
  action,
}: ConfirmDeleteProps) {
  const t = useTranslations();
  const [pending, startTransition] = useTransition();

  return (
    <Dialog>
      <DialogTrigger asChild>
        {quiet ? (
          <Button variant="ghost" size="icon" aria-label={label}>
            <Trash2 aria-hidden />
          </Button>
        ) : (
          <Button variant="danger" size="sm">
            <Trash2 aria-hidden />
            {label}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent
        title={title}
        description={text}
        image={<Character act="cranc:lost" className="-mt-4 size-36" />}
      >
        <div className="flex flex-col gap-4">
          <Button
            size="lg"
            variant="danger"
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                const result = await action();
                if (result.ok) says(t("common.deleted"), "gavina:steal");
                else toast.error(t(`errors.${result.error}`));
              })
            }
          >
            {t("common.delete")}
          </Button>
          <DialogClose asChild>
            <Button size="lg" variant="ghost">
              {t("common.cancel")}
            </Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
