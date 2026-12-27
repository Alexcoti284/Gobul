import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { addPastTripAction } from "@/actions/trips";
import { CloseLink } from "@/components/close-link";
import { PageHeader } from "@/components/page-header";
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
    <main className="mx-auto w-full max-w-page px-4 pt-4 pb-10 lg:px-10 lg:pt-8">
      <CloseLink href="/log" className="-ml-2" />
      <PageHeader
        act="rumbo:idle"
        title={t("pastTitle")}
        text={t("pastText")}
      />
      <div className="mt-8 max-w-xl lg:max-w-none">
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
