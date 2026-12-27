import { ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getFormatter,
  getLocale,
  getTimeZone,
  getTranslations,
} from "next-intl/server";

import { deleteCatchAction } from "@/actions/catches";
import { Field } from "@/components/action-form";
import { inputClass } from "@/components/ui/input";
import { Author } from "@/components/author";
import { BackLink } from "@/components/back-link";
import { ConfirmDelete } from "@/components/confirm-delete";
import { Length, NotLogged, Weight } from "@/components/measures";
import { Pill, PillGroup } from "@/components/pill";
import { Reactions } from "@/components/reactions";
import { SpotName } from "@/components/spot-name";
import { Switch } from "@/components/switch";
import { scientificName, speciesIds } from "@/data/catalog";
import { getCatch } from "@/db/queries/catches";
import { getOwnSpots } from "@/db/queries/spots";
import { listTrips } from "@/db/queries/trips";
import { requireUser } from "@/lib/auth";
import { toLocalInput } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { isId } from "@/lib/validation";

import { CatchPhoto } from "./catch-photo";
import { CatchRow } from "./catch-row";
import { LengthField } from "./length-field";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("catch"))("title") };
}

export default async function CatchPage({
  params,
}: PageProps<"/catches/[id]">) {
  const user = await requireUser();
  const { id } = await params;
  const c = isId(id) && (await getCatch(user.id, id));
  if (!c) notFound();

  const t = await getTranslations();
  const format = await getFormatter();
  const locale = await getLocale();
  const timeZone = await getTimeZone();
  const name = t(`species.${c.speciesId}`);
  const spots = c.isMine ? await getOwnSpots(user.id) : [];
  const trips = c.isMine ? await listTrips(user.id, user.id) : [];
  const decimal = (value: number | null) =>
    value === null
      ? ""
      : format.number(value, { useGrouping: false, maximumFractionDigits: 3 });
  const shortDate = (date: Date) =>
    format.dateTime(date, { dateStyle: "medium" });

  // The owner can touch any row to complete or correct it.
  const row = { catchId: id, isMine: c.isMine };

  return (
    <div className="mx-auto w-full max-w-2xl lg:max-w-none">
      {c.isMine ? (
        <BackLink href={`/bestiary/${c.speciesId}`}>{name}</BackLink>
      ) : (
        <Author user={c.user} />
      )}

      <div
        className={cn(
          "gap-x-10 lg:grid lg:grid-cols-[1.15fr_1fr] lg:items-start",
          c.isPublic && "2xl:grid-cols-[1.2fr_1fr_0.9fr]",
        )}
      >
        <div className="mt-3 lg:sticky lg:top-10 lg:row-span-2 2xl:row-span-1">
          <CatchPhoto
            catchId={id}
            photo={c.photo}
            speciesId={c.speciesId}
            isMine={c.isMine}
          />
        </div>

        <div className="min-w-0">
          <h1 className="mt-6 text-3xl lg:mt-3 lg:text-4xl">{name}</h1>
          <p className="text-soft italic">{scientificName(c.speciesId)}</p>

          <div className="mt-6 card overflow-hidden">
            <CatchRow
              {...row}
              label={t(
                c.lengthSource === "photo"
                  ? "catch.lengthEstimated"
                  : "catch.length",
              )}
              value={<Length mm={c.lengthMm} />}
              missing={c.lengthMm === null}
            >
              <LengthField
                defaultValue={decimal(c.lengthMm && c.lengthMm / 10)}
                photo={c.photo}
              />
            </CatchRow>
            <CatchRow
              {...row}
              label={t("catch.weight")}
              value={<Weight grams={c.weightG} />}
              missing={c.weightG === null}
            >
              <Field
                name="weight"
                label={t("catch.weightKg")}
                inputMode="decimal"
                autoComplete="off"
                defaultValue={decimal(c.weightG && c.weightG / 1000)}
              />
            </CatchRow>
            <CatchRow
              {...row}
              label={t("catch.bait")}
              value={c.bait ?? <NotLogged />}
              missing={c.bait === null}
            >
              <Field
                name="bait"
                label={t("catch.bait")}
                maxLength={80}
                defaultValue={c.bait ?? ""}
              />
            </CatchRow>
            <CatchRow
              {...row}
              label={t("catch.date")}
              value={format.dateTime(c.caughtAt, {
                dateStyle: "long",
                timeStyle: "short",
              })}
            >
              <Field
                name="caughtAt"
                type="datetime-local"
                label={t("catchWizard.dateLabel")}
                defaultValue={toLocalInput(c.caughtAt, timeZone)}
              />
            </CatchRow>
            <CatchRow
              {...row}
              label={t("catch.spot")}
              value={<SpotName spot={c.spot} link={!c.isMine} />}
              missing={c.spot === null}
            >
              <label className="font-extrabold">
                {t("catch.spot")}
                <select
                  name="spotId"
                  defaultValue={
                    c.hasOwnSpot && c.spot && c.spot !== "hidden"
                      ? c.spot.id
                      : ""
                  }
                  className={`${inputClass} mt-1.5`}
                >
                  <option value="">
                    {t(c.trip?.hasSpot ? "catch.sameSpot" : "common.notLogged")}
                  </option>
                  {spots.map((spot) => (
                    <option key={spot.id} value={spot.id}>
                      {spot.name}
                    </option>
                  ))}
                </select>
              </label>
            </CatchRow>
            <CatchRow
              {...row}
              label={t("catch.released")}
              value={
                c.released === null ? (
                  <NotLogged />
                ) : (
                  t(c.released ? "common.yes" : "common.no")
                )
              }
              missing={c.released === null}
            >
              <PillGroup legend={t("catchWizard.finishTitle")}>
                {(["yes", "no", ""] as const).map((value) => (
                  <Pill
                    key={value}
                    type="radio"
                    name="released"
                    value={value}
                    defaultChecked={
                      value ===
                      (c.released === null ? "" : c.released ? "yes" : "no")
                    }
                  >
                    {t(value ? `common.${value}` : "common.notLogged")}
                  </Pill>
                ))}
              </PillGroup>
            </CatchRow>
            {(c.isMine || c.trip) && (
              <CatchRow
                {...row}
                label={t("catch.trip")}
                value={
                  c.trip ? (
                    c.isMine ? (
                      shortDate(c.trip.startedAt)
                    ) : (
                      <Link
                        href={`/trips/${c.trip.id}`}
                        className="text-teal-dark underline underline-offset-4"
                      >
                        {shortDate(c.trip.startedAt)}
                      </Link>
                    )
                  ) : (
                    t("catch.noTrip")
                  )
                }
              >
                <label className="font-extrabold">
                  {t("catch.trip")}
                  <select
                    name="tripId"
                    defaultValue={c.trip?.id ?? ""}
                    className={`${inputClass} mt-1.5`}
                  >
                    <option value="">{t("catch.noTrip")}</option>
                    {c.trip &&
                      !trips.some((trip) => trip.id === c.trip?.id) && (
                        <option value={c.trip.id}>
                          {shortDate(c.trip.startedAt)}
                        </option>
                      )}
                    {trips.map((trip) => (
                      <option key={trip.id} value={trip.id}>
                        {shortDate(trip.startedAt)}
                      </option>
                    ))}
                  </select>
                </label>
              </CatchRow>
            )}
            {c.isMine && (
              <>
                <CatchRow {...row} label={t("catch.species")} value={name}>
                  <label className="font-extrabold">
                    {t("catch.species")}
                    <select
                      name="speciesId"
                      defaultValue={c.speciesId}
                      className={`${inputClass} mt-1.5`}
                    >
                      {speciesIds
                        .map((species) => ({
                          id: species,
                          name: t(`species.${species}`),
                        }))
                        .sort((a, b) => a.name.localeCompare(b.name, locale))
                        .map((species) => (
                          <option key={species.id} value={species.id}>
                            {species.name}
                          </option>
                        ))}
                    </select>
                  </label>
                </CatchRow>
                <CatchRow
                  {...row}
                  label={t("catch.visibility")}
                  value={t(c.isPublic ? "common.public" : "common.private")}
                >
                  <Switch
                    name="isPublic"
                    label={t("catch.public")}
                    hint={t("catch.publicText")}
                    defaultChecked={c.isPublic}
                  />
                </CatchRow>
              </>
            )}
          </div>

          {c.isMine && (
            <div className="mt-6 flex flex-wrap items-center gap-4">
              {c.trip && (
                <Link
                  href={`/trips/${c.trip.id}`}
                  className="inline-flex min-h-11 items-center gap-1 font-extrabold text-teal-dark"
                >
                  {t("catch.seeTrip")}
                  <ChevronRight
                    aria-hidden
                    className="size-5"
                    strokeWidth={3}
                  />
                </Link>
              )}
              <ConfirmDelete
                label={t("catch.delete")}
                title={t("catch.deleteTitle")}
                text={t("catch.deleteText")}
                action={deleteCatchAction.bind(null, id)}
              />
            </div>
          )}
        </div>

        {c.isPublic && (
          <Reactions
            viewerId={user.id}
            target={{ type: "catch", id }}
            className="min-w-0 2xl:mt-3"
          />
        )}
      </div>
    </div>
  );
}
