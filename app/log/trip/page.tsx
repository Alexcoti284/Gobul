import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { startTripAction } from "@/actions/trips";
import { CloseLink } from "@/components/close-link";
import { TripForm } from "@/components/trip-form";
import { listGear } from "@/db/queries/gear";
import { getOwnSpots } from "@/db/queries/spots";
import { getActiveTrip } from "@/db/queries/trips";
import { requireUser } from "@/lib/auth";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("trip"))("startTitle") };
}

export default async function StartTripPage() {
  const user = await requireUser();
  const t = await getTranslations("trip");
  const active = await getActiveTrip(user.id);
  if (active) redirect(`/trips/${active.id}`);

  return (
    <main className="mx-auto w-full max-w-xl px-4 pt-4 pb-10 lg:max-w-5xl lg:px-10 lg:pt-10">
      <CloseLink href="/log" />
      <h1 className="mt-4 text-3xl">{t("startTitle")}</h1>
      <p className="mt-2 mb-8 text-soft">{t("startText")}</p>
      <TripForm
        spots={await getOwnSpots(user.id)}
        gear={await listGear(user.id)}
        action={startTripAction}
        submitLabel={t("start")}
      />
    </main>
  );
}
