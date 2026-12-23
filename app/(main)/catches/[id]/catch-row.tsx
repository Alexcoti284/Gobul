"use client";

import { Pencil, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";

import { updateCatchAction } from "@/actions/catches";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { mascotSays } from "@/components/mascot-toast";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { fromLocalInput } from "@/lib/dates";

type CatchRowProps = {
  catchId: string;
  isMine: boolean;
  label: string;
  value: ReactNode;
  missing?: boolean;
  children: ReactNode; // the field that edits it
};

const rowClass =
  "flex min-h-14 w-full items-center justify-between gap-6 border-b-2 border-sand-1 px-4 py-3 text-left last:border-0";

export function CatchRow({
  catchId,
  isMine,
  label,
  value,
  missing,
  children,
}: CatchRowProps) {
  const t = useTranslations();
  const [open, setOpen] = useState(false);

  const content = (
    <>
      <span className="shrink-0 font-bold text-soft">{label}</span>
      <span className="ml-auto min-w-0 text-right font-extrabold break-words">
        {value}
      </span>
    </>
  );
  if (!isMine) return <div className={rowClass}>{content}</div>;

  const Icon = missing ? Plus : Pencil;
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        className={`${rowClass} cursor-pointer gap-3 hover:bg-sand-1 focus-visible:-outline-offset-3`}
      >
        {content}
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-turquoise-1 text-turquoise-dark">
          <Icon
            role="img"
            aria-label={t(missing ? "common.add" : "common.edit")}
            className="size-4"
            strokeWidth={3}
          />
        </span>
      </DialogTrigger>
      <DialogContent title={label} focusField>
        <ActionForm
          action={(data) => {
            const date = data.get("caughtAt");
            if (date !== null) {
              data.set("caughtAt", fromLocalInput(String(date)));
            }
            return updateCatchAction(catchId, data);
          }}
          onSuccess={() => {
            setOpen(false);
            mascotSays(t("catch.saved"));
          }}
        >
          {children}
          <SubmitButton>{t("common.save")}</SubmitButton>
        </ActionForm>
      </DialogContent>
    </Dialog>
  );
}
