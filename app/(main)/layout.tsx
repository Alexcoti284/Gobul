import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { ActiveTripBar } from "@/components/active-trip-bar";
import { BottomNav } from "@/components/bottom-nav";
import { Sidebar } from "@/components/sidebar";
import { getActiveTrip } from "@/db/queries/trips";
import { requireUser } from "@/lib/auth";

export default async function MainLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await requireUser();
  const t = await getTranslations("nav");
  const trip = await getActiveTrip(user.id);

  return (
    <>
      <a
        href="#content"
        className="fixed top-2 left-2 z-50 -translate-y-20 rounded-2xl bg-ink px-4 py-3 font-bold text-paper focus:translate-y-0"
      >
        {t("skip")}
      </a>
      <Sidebar user={user} />
      <main id="content" className="px-4 pt-6 pb-32 lg:pt-10 lg:pb-12 lg:pl-64">
        <div className="mx-auto max-w-272 lg:px-8 2xl:max-w-304">
          {trip && <ActiveTripBar trip={trip} />}
          {children}
        </div>
      </main>
      <BottomNav username={user.username} />
    </>
  );
}
