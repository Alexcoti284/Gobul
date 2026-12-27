"use client";

import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";

import { saveSpotAction } from "@/actions/spots";
import { ActionForm, Field, SubmitButton } from "@/components/action-form";
import { says } from "@/components/notice";
import { Switch } from "@/components/switch";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import type { SpotOnMap } from "@/db/queries/spots";

import type { MapView } from "./pick-map";

// Leaflet only works in the browser, and only these screens need it.
const PickMap = dynamic(() => import("./pick-map"), {
  ssr: false,
  loading: () => (
    <div className="h-64 rounded-sheet border-2 border-pen bg-sea-1 sm:h-72 lg:h-96" />
  ),
});

type SpotDialogProps = {
  spot?: SpotOnMap;
  start?: () => MapView | undefined; // where the map is already looking
  onSaved?: (id: string) => void;
  children: ReactNode; // the button that opens it
};

// Creates a spot, or edits the one it gets.
export function SpotDialog({
  spot,
  start,
  onSaved,
  children,
}: SpotDialogProps) {
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState<MapView>();

  return (
    <Dialog
      open={open}
      onOpenChange={(open) => {
        if (open) setPlace(spot ?? start?.());
        setOpen(open);
      }}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent wide title={t(spot ? "spots.edit" : "spots.new")}>
        <ActionForm
          action={(data) => saveSpotAction(spot?.id ?? null, data)}
          onSuccess={(id) => {
            setOpen(false);
            says(t("spots.saved"), "candil:catch");
            onSaved?.(id);
          }}
        >
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-8">
            <PickMap start={place} />
            <div className="flex flex-col gap-5">
              <Field
                name="name"
                label={t("spots.name")}
                maxLength={60}
                autoComplete="off"
                defaultValue={spot?.name}
              />
              <Field
                name="notes"
                label={t("spots.notes")}
                hint={t("spots.notesHint")}
                render={(props) => (
                  <textarea
                    {...props}
                    rows={2}
                    maxLength={500}
                    defaultValue={spot?.notes ?? ""}
                    className={`${props.className} py-3`}
                  />
                )}
              />
              <Switch
                name="isPublic"
                label={t("spots.public")}
                hint={t("spots.publicText")}
                defaultChecked={spot?.isPublic ?? false}
              />
              <SubmitButton>{t("spots.save")}</SubmitButton>
            </div>
          </div>
        </ActionForm>
      </DialogContent>
    </Dialog>
  );
}
