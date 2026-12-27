"use client";

import { useOffline } from "next/offline";
import { useTranslations } from "next-intl";

import { Character } from "./character";

// While there is no connection, Next.js keeps what was sent and tries again.
export function OfflineBanner() {
  const t = useTranslations("offline");
  const isOffline = useOffline();

  return (
    <div role="status" className="sticky top-0 z-50 lg:z-30">
      {isOffline && (
        <p className="flex items-center justify-center gap-2 bg-ink px-4 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2 text-center text-sm font-bold text-paper">
          <Character act="candil:wait" className="-mt-2 size-10" />
          {t("waiting")}
        </p>
      )}
    </div>
  );
}
