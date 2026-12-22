"use client";

import { Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTransition } from "react";
import { toast } from "sonner";

import { Mascot } from "@/components/mascot";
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
  action: () => Promise<Result>;
};

export function ConfirmDelete({
  label,
  title,
  text,
  action,
}: ConfirmDeleteProps) {
  const t = useTranslations();
  const [pending, startTransition] = useTransition();

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="danger" size="sm">
          <Trash2 aria-hidden />
          {label}
        </Button>
      </DialogTrigger>
      <DialogContent
        title={title}
        description={text}
        image={<Mascot mood="lost" className="size-24" />}
      >
        <div className="flex flex-col gap-4">
          <Button
            size="lg"
            variant="danger"
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                const result = await action();
                if (!result.ok) toast.error(t(`errors.${result.error}`));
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
