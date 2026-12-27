import "server-only";

import type { getTranslations } from "next-intl/server";

import { scientificName, type SpeciesId } from "@/data/catalog";
import {
  getCatchesToExport,
  getSpotsToExport,
  getTripsToExport,
} from "@/db/queries/export";

import { toLocalInput } from "./dates";

type Translate = Awaited<ReturnType<typeof getTranslations<never>>>;

// What was not logged stays empty here too: a zero would spoil the averages of
// whoever opens the file.
const yesNo = (t: Translate, value: boolean | null) =>
  value === null ? null : t(value ? "common.yes" : "common.no");

const dateTime = (date: Date | null, timeZone: string) =>
  date && toLocalInput(date, timeZone).replace("T", " ");

const per = (value: number | null, unit: number) =>
  value === null ? null : value / unit;

// Each one gives the rows of a file, the first with the name of the columns.
export const exports = {
  catches: async (userId: string, t: Translate, timeZone: string) => [
    [
      t("catch.date"),
      t("catch.species"),
      t("export.scientificName"),
      t("catch.lengthCm"),
      t("catch.lengthEstimated"),
      t("catch.weightKg"),
      t("catch.bait"),
      t("catch.released"),
      t("catch.spot"),
      t("export.tripStart"),
      t("catch.public"),
    ],
    ...(await getCatchesToExport(userId)).map((c) => [
      dateTime(c.caughtAt, timeZone),
      t(`species.${c.speciesId as SpeciesId}`),
      scientificName(c.speciesId as SpeciesId),
      per(c.lengthMm, 10),
      yesNo(t, c.lengthSource && c.lengthSource === "photo"),
      per(c.weightG, 1000),
      c.bait,
      yesNo(t, c.released),
      c.spot,
      dateTime(c.tripStart, timeZone),
      yesNo(t, c.isPublic),
    ]),
  ],

  trips: async (userId: string, t: Translate, timeZone: string) => [
    [
      t("export.start"),
      t("export.end"),
      t("trip.modality"),
      t("trip.spot"),
      t("trip.gear"),
      t("trip.catches"),
      t("trip.notes"),
      t("trip.public"),
    ],
    ...(await getTripsToExport(userId)).map((trip) => [
      dateTime(trip.startedAt, timeZone),
      dateTime(trip.endedAt, timeZone),
      trip.modality && t(`modality.${trip.modality}`),
      trip.spot,
      trip.gear,
      trip.catches,
      trip.notes,
      yesNo(t, trip.isPublic),
    ]),
  ],

  spots: async (userId: string, t: Translate) => [
    [
      t("spots.name"),
      t("export.lat"),
      t("export.lng"),
      t("spots.notes"),
      t("spots.public"),
    ],
    ...(await getSpotsToExport(userId)).map((spot) => [
      spot.name,
      spot.lat,
      spot.lng,
      spot.notes,
      yesNo(t, spot.isPublic),
    ]),
  ],
};
