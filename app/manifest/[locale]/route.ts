import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";

import { locales, siteName, themeColors } from "@/config/site";

// Browsers fetch the manifest without cookies, so the language is in the URL.
export async function GET(
  _request: Request,
  { params }: RouteContext<"/manifest/[locale]">,
) {
  const { locale } = await params;
  if (!hasLocale(locales, locale)) return new Response(null, { status: 404 });
  const t = await getTranslations({ locale });

  return Response.json(
    {
      id: "/",
      name: siteName,
      short_name: siteName,
      description: t("meta.description"),
      lang: locale,
      start_url: "/feed",
      scope: "/",
      display: "standalone",
      background_color: themeColors.light,
      theme_color: themeColors.light,
      icons: [
        { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
        { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
        {
          src: "/icons/maskable-512.png",
          sizes: "512x512",
          type: "image/png",
          purpose: "maskable",
        },
      ],
      shortcuts: [
        { name: t("nav.log"), url: "/log" },
        { name: t("nav.bestiary"), url: "/bestiary" },
      ],
    },
    { headers: { "Content-Type": "application/manifest+json" } },
  );
}
