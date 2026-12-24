"use client";

import { WifiOff } from "lucide-react";
import { useOffline } from "next/offline";
import { useTranslations } from "next-intl";

// While there is no connection, Next.js keeps what was sent and tries again.
export function OfflineBanner() {
  const t = useTranslations("offline");
  const isOffline = useOffline();

  return (
    <div role="status" className="sticky top-0 z-50">
      {isOffline && (
        <p className="flex items-center justify-center gap-2 bg-ink px-4 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2 text-center text-sm font-semibold text-paper">
          <WifiOff aria-hidden className="size-4 shrink-0" />
          {t("waiting")}
        </p>
      )}
    </div>
  );
}
