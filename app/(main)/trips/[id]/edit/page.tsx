import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { updateTripAction } from "@/actions/trips";
import { BackLink } from "@/components/back-link";
import { TripForm } from "@/components/trip-form";
import { listGear } from "@/db/queries/gear";
import { getOwnSpots } from "@/db/queries/spots";
import { getTrip } from "@/db/queries/trips";
import { requireUser } from "@/lib/auth";
import { isId } from "@/lib/validation";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("trip"))("editTitle") };
}

export default async function EditTripPage({
  params,
}: PageProps<"/trips/[id]/edit">) {
  const user = await requireUser();
  const { id } = await params;
  const trip = isId(id) && (await getTrip(user.id, id));
  if (!trip || !trip.isMine) notFound();
  const t = await getTranslations();

  return (
    <div className="mx-auto w-full max-w-xl lg:max-w-none">
      <BackLink href={`/trips/${id}`}>{t("trip.one")}</BackLink>
      <h1 className="mt-2 mb-8 text-3xl">{t("trip.editTitle")}</h1>
      <TripForm
        withTimes
        trip={trip}
        spots={await getOwnSpots(user.id)}
        gear={await listGear(user.id)}
        action={updateTripAction.bind(null, id)}
        submitLabel={t("common.save")}
      />
    </div>
  );
}
