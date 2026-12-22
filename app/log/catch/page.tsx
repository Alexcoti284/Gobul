import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { z } from "zod";

import { isSpeciesId } from "@/data/catalog";
import { getUsualChoices } from "@/db/queries/catches";
import { getOwnSpots } from "@/db/queries/spots";
import { getTrip } from "@/db/queries/trips";
import { requireUser } from "@/lib/auth";

import { CatchWizard } from "./catch-wizard";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("log"))("catch") };
}

export default async function LogCatchPage({
  searchParams,
}: PageProps<"/log/catch">) {
  const user = await requireUser();
  const { trip: tripId, species } = await searchParams;

  const id = z.guid().safeParse(tripId).data;
  const trip = id ? await getTrip(user.id, id) : null;
  if (tripId && !trip?.isMine) notFound();

  return (
    <CatchWizard
      trip={
        trip && {
          id: trip.id,
          startedAt: trip.startedAt,
          active: !trip.endedAt,
        }
      }
      species={
        typeof species === "string" && isSpeciesId(species) ? species : ""
      }
      spots={await getOwnSpots(user.id)}
      {...await getUsualChoices(user.id)}
    />
  );
}
