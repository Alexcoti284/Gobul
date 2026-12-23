import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { addPastTripAction } from "@/actions/trips";
import { CloseLink } from "@/components/close-link";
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
    <main className="mx-auto w-full max-w-xl px-4 pt-4 pb-10 lg:max-w-5xl lg:px-10 lg:pt-10">
      <CloseLink href="/log" />
      <h1 className="mt-4 text-3xl">{t("pastTitle")}</h1>
      <p className="mt-2 mb-8 text-soft">{t("pastText")}</p>
      <TripForm
        withTimes
        spots={await getOwnSpots(user.id)}
        gear={await listGear(user.id)}
        action={addPastTripAction}
        submitLabel={t("pastSave")}
      />
    </main>
  );
}
