"use client";

import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";

import { deleteGearAction, saveGearAction } from "@/actions/gear";
import { ActionForm, Field, SubmitButton } from "@/components/action-form";
import { mascotSays } from "@/components/mascot-toast";
import { ConfirmDelete } from "@/components/confirm-delete";
import { Pill, PillGroup } from "@/components/pill";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { gearTypes } from "@/data/catalog";
import type { GearItem } from "@/db/queries/gear";

type GearDialogProps = {
  item?: GearItem;
  onSaved?: (id: string) => void;
  children: ReactNode; // the button that opens it
};

// Adds a piece of gear, or edits the one it gets.
export function GearDialog({ item, onSaved, children }: GearDialogProps) {
  const t = useTranslations();
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent title={t(item ? "gear.edit" : "gear.new")}>
        <ActionForm
          action={(data) => saveGearAction(item?.id ?? null, data)}
          onSuccess={(id) => {
            setOpen(false);
            mascotSays(t("gear.saved"), "cast");
            onSaved?.(id);
          }}
        >
          <PillGroup legend={t("gear.type")}>
            {gearTypes.map((type) => (
              <Pill
                key={type}
                type="radio"
                name="type"
                value={type}
                defaultChecked={type === (item?.type ?? gearTypes[0])}
              >
                {t(`gearType.${type}`)}
              </Pill>
            ))}
          </PillGroup>
          <Field
            name="name"
            label={t("gear.name")}
            maxLength={60}
            autoComplete="off"
            defaultValue={item?.name}
          />
          <Field
            name="brand"
            label={t("gear.brand")}
            maxLength={40}
            autoComplete="off"
            defaultValue={item?.brand ?? ""}
          />
          <Field
            name="notes"
            label={t("gear.notes")}
            hint={t("gear.notesHint")}
            render={(props) => (
              <textarea
                {...props}
                rows={2}
                maxLength={300}
                defaultValue={item?.notes ?? ""}
                className={`${props.className} py-3`}
              />
            )}
          />
          <SubmitButton>{t("gear.save")}</SubmitButton>
        </ActionForm>
        {item && (
          <div className="mt-6 flex justify-center">
            <ConfirmDelete
              label={t("gear.delete")}
              title={t("gear.deleteTitle")}
              text={t("gear.deleteText")}
              action={deleteGearAction.bind(null, item.id)}
            />
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
