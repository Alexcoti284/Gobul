import { cookies, headers } from "next/headers";
import { getRequestConfig } from "next-intl/server";

import { defaultTimeZone } from "@/config/site";
import { getCurrentUser } from "@/lib/auth";

import { isLocale, matchLocale } from "./match-locale";

export const LOCALE_COOKIE = "locale";
export const TIME_ZONE_COOKIE = "tz";

const isTimeZone = (value: string) => {
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return true;
  } catch {
    return false;
  }
};

// The language asked for in code, then the profile, then the cookie of a visitor,
// then the browser.
export default getRequestConfig(async ({ locale: requested }) => {
  const jar = await cookies();
  const cookie = jar.get(LOCALE_COOKIE)?.value;
  const locale =
    requested ??
    (await getCurrentUser())?.locale ??
    (isLocale(cookie)
      ? cookie
      : matchLocale((await headers()).get("accept-language")));

  const timeZone = jar.get(TIME_ZONE_COOKIE)?.value;

  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
    timeZone: timeZone && isTimeZone(timeZone) ? timeZone : defaultTimeZone,
  };
});
