"use client";

import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect } from "react";

import { FLASH_COOKIE, flashes, type Flash } from "@/config/flash";

import { mascotSays } from "./mascot-toast";

// Shows the notice that an action left before changing page.
export function FlashNotice() {
  const t = useTranslations("flash");
  const pathname = usePathname();

  useEffect(() => {
    const name = document.cookie.match(
      new RegExp(`(?:^|; )${FLASH_COOKIE}=(\\w+)`),
    )?.[1];
    if (!name) return;
    document.cookie = `${FLASH_COOKIE}=; path=/; max-age=0`;
    if (name in flashes) mascotSays(t(name as Flash), flashes[name as Flash]);
  }, [pathname, t]);

  return null;
}
