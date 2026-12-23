import "server-only";

import { cookies } from "next/headers";

import { themes, type Theme } from "@/config/site";

export const THEME_COOKIE = "theme";

export const isTheme = (value: unknown): value is Theme =>
  (themes as readonly unknown[]).includes(value);

// It depends on the screen in front of you, so it stays in the device.
export async function getTheme(): Promise<Theme> {
  const value = (await cookies()).get(THEME_COOKIE)?.value;
  return isTheme(value) ? value : "auto";
}
