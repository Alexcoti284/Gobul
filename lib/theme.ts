import "server-only";

import { cookies } from "next/headers";

import { themes, type Theme } from "@/config/site";

export const THEME_COOKIE = "theme";
export const STILL_COOKIE = "still";

export const isTheme = (value: unknown): value is Theme =>
  (themes as readonly unknown[]).includes(value);

// These depend on the screen in front of you, so they stay in the device.
export async function getTheme(): Promise<Theme> {
  const value = (await cookies()).get(THEME_COOKIE)?.value;
  return isTheme(value) ? value : "auto";
}

/** Whether the drawings have been asked to keep still. */
export async function getStill() {
  return (await cookies()).has(STILL_COOKIE);
}
