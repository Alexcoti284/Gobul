import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { addPastTripAction } from "@/actions/trips";
import { CloseLink } from "@/components/close-link";
import { Place } from "@/components/place";
import { TripForm } from "@/components/trip-form";
import { listGear } from "@/db/queries/gear";
import { getOwnSpots } from "@/db/queries/spots";
import { requireUser } from "@/lib/auth";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("trip"))("pastTitle") };
}

export default async function PastTripPage() {
  const user = await requireUser();
  const t = await getTranslations("trip");

  return (
    <main className="columns-page pt-6 pb-10 lg:pt-10">
      <Place
        name="pier"
        act="remo:idle"
        title={t("pastTitle")}
        text={t("pastText")}
        low
      />
      <CloseLink
        href="/log"
        className="absolute top-4 left-4 bg-card text-ink lg:top-8 lg:left-8"
      />
      <div className="mt-8 w-full max-w-xl lg:max-w-none">
        <TripForm
          withTimes
          spots={await getOwnSpots(user.id)}
          gear={await listGear(user.id)}
          action={addPastTripAction}
          submitLabel={t("pastSave")}
        />
      </div>
    </main>
  );
}
