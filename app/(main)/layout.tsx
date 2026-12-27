import { getTimeZone, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { BottomNav } from "@/components/bottom-nav";
import { Sidebar } from "@/components/sidebar";
import { getChests } from "@/db/queries/rewards";
import { getActiveTrip } from "@/db/queries/trips";
import { requireUser } from "@/lib/auth";

export default async function MainLayout({
  children,
}: {
  children: ReactNode;
}) {
  // The menu gets to the browser, so it carries nothing it does not show.
  const { id, username, name, avatar, frame } = await requireUser();
  const user = { username, name, avatar, frame };
  const t = await getTranslations("nav");
  const [trip, { waiting }] = await Promise.all([
    getActiveTrip(id),
    getChests(id, await getTimeZone()),
  ]);

  return (
    <>
      <a
        href="#content"
        className="fixed top-2 left-2 z-50 -translate-y-20 rounded-2xl bg-ink px-4 py-3 font-bold text-paper focus:translate-y-0"
      >
        {t("skip")}
      </a>
      <Sidebar user={user} trip={trip} chests={waiting} />
      <main
        id="content"
        className="overflow-x-clip pt-6 pb-36 lg:pt-10 lg:pb-16 lg:pl-64"
      >
        <div className="mx-auto max-w-7xl px-4 lg:px-10">{children}</div>
      </main>
      <BottomNav user={user} trip={trip} chests={waiting} />
    </>
  );
}
