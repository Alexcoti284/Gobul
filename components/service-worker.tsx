"use client";

import { useEffect } from "react";

// The version makes the browser install it again, and with it save the offline
// page again, when the language or the theme change.
export function ServiceWorker({ version }: { version: string }) {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    // Private windows may not allow it. The app works the same without it.
    navigator.serviceWorker
      ?.register(`/sw.js?${version}`, { updateViaCache: "none" })
      .catch(() => {});
  }, [version]);

  return null;
}
