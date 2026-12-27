import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTimeZone, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { FlashNotice } from "@/components/flash-notice";
import { OfflineBanner } from "@/components/offline-banner";
import { ServiceWorker } from "@/components/service-worker";
import { TimeZoneSync } from "@/components/time-zone-sync";
import { Toaster } from "@/components/ui/sonner";
import { WardrobeProvider } from "@/components/wardrobe";
import { siteName, themeColors } from "@/config/site";
import { appUrl } from "@/config/url";
import { getCurrentUser } from "@/lib/auth";
import { getStill, getTheme } from "@/lib/theme";

import "./globals.css";

const nunito = localFont({
  src: "./fonts/nunito.woff2",
  weight: "200 1000",
  variable: "--font-nunito",
});
const fredoka = localFont({
  src: "./fonts/fredoka.woff2",
  weight: "300 700",
  variable: "--font-fredoka",
});

export async function generateViewport(): Promise<Viewport> {
  const theme = await getTheme();
  return {
    themeColor:
      theme === "auto"
        ? (["light", "dark"] as const).map((scheme) => ({
            media: `(prefers-color-scheme: ${scheme})`,
            color: themeColors[scheme],
          }))
        : themeColors[theme],
    viewportFit: "cover",
    // Keeps the fixed footers above the on-screen keyboard.
    interactiveWidget: "resizes-content",
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  const locale = await getLocale();
  return {
    metadataBase: new URL(appUrl),
    title: { default: t("title"), template: `%s · ${siteName}` },
    description: t("description"),
    applicationName: siteName,
    manifest: `/manifest/${locale}`,
    appleWebApp: { capable: true, title: siteName },
    // What a chat shows when someone shares a link.
    openGraph: {
      type: "website",
      siteName,
      locale: locale === "es" ? "es_ES" : "en_GB",
      images: {
        url: "/icons/share.png",
        width: 1200,
        height: 630,
        alt: t("image"),
      },
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const locale = await getLocale();
  const theme = await getTheme();
  // The page of an error has to work without the database.
  const user = await getCurrentUser().catch(() => null);

  return (
    <html
      lang={locale}
      data-theme={theme}
      data-motion={(await getStill()) ? "still" : undefined}
      className={`${nunito.variable} ${fredoka.variable}`}
    >
      <body>
        <NextIntlClientProvider>
          <WardrobeProvider hat={user?.hat} skin={user?.skin}>
            <OfflineBanner />
            {children}
            <FlashNotice />
            <Toaster />
          </WardrobeProvider>
        </NextIntlClientProvider>
        <TimeZoneSync current={await getTimeZone()} />
        <ServiceWorker version={`locale=${locale}&theme=${theme}`} />
      </body>
    </html>
  );
}
