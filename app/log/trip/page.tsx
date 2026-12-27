import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { startTripAction } from "@/actions/trips";
import { CloseLink } from "@/components/close-link";
import { PageHeader } from "@/components/page-header";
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
    <main className="mx-auto w-full max-w-page px-4 pt-4 pb-10 lg:px-10 lg:pt-8">
      <CloseLink href="/log" className="-ml-2" />
      <PageHeader
        act="rumbo:hello"
        title={t("startTitle")}
        text={t("startText")}
      />
      <div className="mt-8 max-w-xl lg:max-w-none">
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
