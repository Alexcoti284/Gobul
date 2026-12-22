"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

// The server formats dates too, so it needs to know the visitor's time zone.
export function TimeZoneSync({ current }: { current: string }) {
  const router = useRouter();

  useEffect(() => {
    const { timeZone } = Intl.DateTimeFormat().resolvedOptions();
    if (timeZone && timeZone !== current) {
      document.cookie = `tz=${timeZone}; path=/; max-age=31536000; samesite=lax`;
      if (document.cookie.includes("tz=")) router.refresh();
    }
  }, [current, router]);

  return null;
}
