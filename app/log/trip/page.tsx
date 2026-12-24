import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { startTripAction } from "@/actions/trips";
import { CloseLink } from "@/components/close-link";
import { Place } from "@/components/place";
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
    <main className="columns-page pt-6 pb-10 lg:pt-10">
      <Place
        name="pier"
        act="remo:row"
        title={t("startTitle")}
        text={t("startText")}
        low
      />
      <CloseLink
        href="/log"
        className="absolute top-4 left-4 bg-card text-ink lg:top-8 lg:left-8"
      />
      <div className="mt-8 w-full max-w-xl lg:max-w-none">
        <TripForm
          spots={await getOwnSpots(user.id)}
          gear={await listGear(user.id)}
          action={startTripAction}
          submitLabel={t("start")}
        />
      </div>
    </main>
  );
}
