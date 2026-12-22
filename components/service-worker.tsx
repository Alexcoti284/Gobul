"use client";

import { useEffect } from "react";

// The locale makes the browser install it again, and with it save the offline
// page again, when the language changes.
export function ServiceWorker({ locale }: { locale: string }) {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    // Private windows may not allow it. The app works the same without it.
    navigator.serviceWorker
      ?.register(`/sw.js?locale=${locale}`, { updateViaCache: "none" })
      .catch(() => {});
  }, [locale]);

  return null;
}
