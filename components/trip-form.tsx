"use client";

import Link from "next/link";
import { useTimeZone, useTranslations } from "next-intl";

import { ActionForm, Field, SubmitButton } from "@/components/action-form";
import { Pill, PillGroup } from "@/components/pill";
import { Switch } from "@/components/switch";
import { gearTypes, modalities, type GearType } from "@/data/catalog";
import type { TripDetail } from "@/db/queries/trips";
import type { Result } from "@/lib/action";
import { fromLocalInput, toLocalInput } from "@/lib/dates";

type TripFormProps = {
  // Without times, the trip starts right now.
  withTimes?: boolean;
  trip?: TripDetail;
  spots: { id: string; name: string }[];
  gear: { id: string; type: GearType; name: string; brand: string | null }[];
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
  const minutes =
    trip?.endedAt &&
    Math.max(
      1,
      Math.round((trip.endedAt.getTime() - trip.startedAt.getTime()) / 60_000),
    );

  return (
    <ActionForm
      className="gap-7"
      action={(data) => {
        const startedAt = data.get("startedAt");
        if (startedAt !== null) {
          data.set("startedAt", fromLocalInput(String(startedAt)));
        }
        return action(data);
      }}
    >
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

      <Field
        name="spotId"
        label={t("trip.spot")}
        render={(props) => (
          <select
            {...props}
            defaultValue={
              trip?.spot && trip.spot !== "hidden" ? trip.spot.id : ""
            }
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

      <div>
        <h2 className="mb-3 font-sans text-base font-extrabold">
          {t("trip.gear")}
        </h2>
        {gear.length === 0 && (
          <p className="text-soft">
            {t("trip.noGear")}{" "}
            <Link
              href="/gear"
              className="font-extrabold text-turquoise-dark underline underline-offset-4"
            >
              {t("trip.addGear")}
            </Link>
          </p>
        )}
        <div className="flex flex-col gap-4">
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
                      defaultChecked={trip?.gear.some(
                        ({ id }) => id === item.id,
                      )}
                    >
                      {item.name}
                    </Pill>
                  ))}
              </PillGroup>
            ))}
        </div>
      </div>

      {withTimes && <NotesField defaultValue={trip?.notes} />}
      <Switch
        name="isPublic"
        label={t("trip.public")}
        hint={t("trip.publicText")}
        defaultChecked={trip?.isPublic ?? true}
      />
      <SubmitButton>{submitLabel}</SubmitButton>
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
