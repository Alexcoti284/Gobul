// Single place to rename the app. Everything else reads it from here.
export const siteName = "Gobul";

export const locales = ["es", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

// Used until the browser reports its own, and for the monthly ranking,
// which needs the same month boundaries for everybody.
export const defaultTimeZone = "Europe/Madrid";

// "auto" follows the device.
export const themes = ["light", "auto", "dark"] as const;
export type Theme = (typeof themes)[number];
// The colour of the page in each one, for the bars of the browser.
export const themeColors = { light: "#eaf1f3", dark: "#0d1c27" };

// The public OpenStreetMap server, fine for a small app that credits it. With
// more traffic, change it here for a provider of your own.
export const mapTiles = {
  url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
  credit: "https://www.openstreetmap.org/copyright",
  maxZoom: 19,
};
