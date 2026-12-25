"use client";

import { Plus } from "lucide-react";
import { useTimeZone, useTranslations } from "next-intl";
import { useState } from "react";

import { ActionForm, Field, SubmitButton } from "@/components/action-form";
import { GearDialog } from "@/components/gear-dialog";
import { SpotDialog } from "@/components/map/spot-dialog";
import { Pill, PillGroup } from "@/components/pill";
import { Switch } from "@/components/switch";
import { Button } from "@/components/ui/button";
import { gearTypes, modalities } from "@/data/catalog";
import type { GearItem } from "@/db/queries/gear";
import type { TripDetail } from "@/db/queries/trips";
import type { Result } from "@/lib/action";
import { fromLocalInput, toLocalInput } from "@/lib/dates";

type TripFormProps = {
  // Without times, the trip starts right now.
  withTimes?: boolean;
  trip?: TripDetail;
  spots: { id: string; name: string }[];
  gear: GearItem[];
  action: (data: FormData) => Promise<Result>;
  submitLabel: string;
};

export function TripForm({
  withTimes,
  trip,
  spots,
  gear,
  action,
  submitLabel,
}: TripFormProps) {
  const t = useTranslations();
  const timeZone = useTimeZone();
  const [spotId, setSpotId] = useState(
    trip?.spot && trip.spot !== "hidden" ? trip.spot.id : "",
  );
  // Gear created from here comes already chosen.
  const [added, setAdded] = useState<string[]>([]);
  const minutes =
    trip?.endedAt &&
    Math.max(
      1,
      Math.round((trip.endedAt.getTime() - trip.startedAt.getTime()) / 60_000),
    );

  return (
    <ActionForm
      className="gap-7 lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-12"
      action={(data) => {
        const startedAt = data.get("startedAt");
        if (startedAt !== null) {
          data.set("startedAt", fromLocalInput(String(startedAt)));
        }
        return action(data);
      }}
    >
      <div className="flex flex-col gap-7">
        {withTimes && (
          <Field
            name="startedAt"
            type="datetime-local"
            label={t("trip.startedAt")}
            defaultValue={trip && toLocalInput(trip.startedAt, timeZone)}
          />
        )}
        {withTimes && (!trip || trip.endedAt) && (
          <DurationFields minutes={minutes ?? undefined} />
        )}

        <div>
          <Field
            name="spotId"
            label={t("trip.spot")}
            render={(props) => (
              <select
                {...props}
                value={spotId}
                onChange={(event) => setSpotId(event.target.value)}
              >
                <option value="">{t("common.notLogged")}</option>
                {spots.map((spot) => (
                  <option key={spot.id} value={spot.id}>
                    {spot.name}
                  </option>
                ))}
              </select>
            )}
          />
          <SpotDialog onSaved={setSpotId}>
            <Button variant="secondary" size="sm" className="mt-3">
              <Plus aria-hidden strokeWidth={3} />
              {t("spots.new")}
            </Button>
          </SpotDialog>
        </div>

        <PillGroup legend={t("trip.modality")}>
          <Pill
            type="radio"
            name="modality"
            value=""
            defaultChecked={!trip?.modality}
          >
            {t("common.notLogged")}
          </Pill>
          {modalities.map((modality) => (
            <Pill
              key={modality}
              type="radio"
              name="modality"
              value={modality}
              defaultChecked={trip?.modality === modality}
            >
              {t(`modality.${modality}`)}
            </Pill>
          ))}
        </PillGroup>
      </div>

      <div className="flex flex-col gap-7">
        <div>
          <h2 className="mb-3 font-sans text-base font-extrabold">
            {t("trip.gear")}
          </h2>
          <div className="flex flex-col gap-4 not-empty:mb-4">
            {gearTypes
              .filter((type) => gear.some((item) => item.type === type))
              .map((type) => (
                <PillGroup key={type} legend={t(`gearTypes.${type}`)}>
                  {gear
                    .filter((item) => item.type === type)
                    .map((item) => (
                      <Pill
                        key={item.id}
                        type="checkbox"
                        name="gearIds"
                        value={item.id}
                        defaultChecked={
                          added.includes(item.id) ||
                          trip?.gear.some(({ id }) => id === item.id)
                        }
                      >
                        {item.name}
                      </Pill>
                    ))}
                </PillGroup>
              ))}
          </div>
          <GearDialog onSaved={(id) => setAdded([...added, id])}>
            <Button variant="secondary" size="sm">
              <Plus aria-hidden strokeWidth={3} />
              {t("trip.addGear")}
            </Button>
          </GearDialog>
        </div>

        {withTimes && <NotesField defaultValue={trip?.notes} />}
        <Switch
          name="isPublic"
          label={t("trip.public")}
          hint={t("trip.publicText")}
          defaultChecked={trip?.isPublic ?? true}
        />
        <SubmitButton>{submitLabel}</SubmitButton>
      </div>
    </ActionForm>
  );
}

export function NotesField({ defaultValue }: { defaultValue?: string | null }) {
  const t = useTranslations("trip");
  return (
    <Field
      name="notes"
      label={t("notes")}
      hint={t("notesHint")}
      render={(props) => (
        <textarea
          {...props}
          rows={3}
          maxLength={1000}
          defaultValue={defaultValue ?? ""}
          className={`${props.className} py-3`}
        />
      )}
    />
  );
}

export function DurationFields({ minutes }: { minutes?: number }) {
  const t = useTranslations("trip");
  return (
    <fieldset>
      <legend className="mb-1.5 font-extrabold">{t("duration")}</legend>
      <div className="grid grid-cols-2 gap-4">
        <Field
          name="hours"
          label={t("hours")}
          inputMode="numeric"
          maxLength={2}
          defaultValue={minutes && Math.floor(minutes / 60)}
        />
        <Field
          name="minutes"
          label={t("minutes")}
          inputMode="numeric"
          maxLength={2}
          defaultValue={minutes && minutes % 60}
        />
      </div>
    </fieldset>
  );
}
