import { defaultLocale, locales, type Locale } from "@/config/site";

export const isLocale = (value: unknown): value is Locale =>
  (locales as readonly unknown[]).includes(value);

// First supported language of an Accept-Language header, by preference.
export function matchLocale(header: string | null): Locale {
  const languages = (header ?? "")
    .split(",")
    .map((entry) => {
      const [tag, q] = entry.trim().split(";q=");
      return { language: tag.split("-")[0].toLowerCase(), q: Number(q ?? 1) };
    })
    .filter((entry) => entry.q > 0)
    .sort((a, b) => b.q - a.q);

  return (
    languages.map((entry) => entry.language).find(isLocale) ?? defaultLocale
  );
}
