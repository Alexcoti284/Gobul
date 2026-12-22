// Single place to rename the app. Everything else reads it from here.
export const siteName = "Gobul";

export const locales = ["es", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

// Used until the browser reports its own, and for the monthly ranking,
// which needs the same month boundaries for everybody.
export const defaultTimeZone = "Europe/Madrid";

export const themeColor = "#FFFBF2";
