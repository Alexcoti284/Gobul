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
  return {
    metadataBase: new URL(process.env.APP_URL ?? "http://localhost:3000"),
    title: { default: siteName, template: `%s · ${siteName}` },
    description: t("description"),
    applicationName: siteName,
    manifest: `/manifest/${await getLocale()}`,
    appleWebApp: { capable: true, title: siteName },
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
