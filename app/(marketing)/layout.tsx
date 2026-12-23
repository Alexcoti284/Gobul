import Link from "next/link";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { LocaleSwitcher } from "@/components/locale-switcher";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-switcher";

export default async function MarketingLayout({
  children,
}: {
  children: ReactNode;
}) {
  const t = await getTranslations("landing");

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex h-20 w-full max-w-6xl items-center justify-between gap-2 px-4 sm:gap-4 print:hidden">
        <Link href="/" className="rounded-2xl">
          <Logo />
        </Link>
        <div className="flex items-center gap-2">
          <LocaleSwitcher short />
          <ThemeToggle />
        </div>
      </header>
      <main className="flex flex-1 flex-col">{children}</main>
      <footer className="bg-sand-1 text-soft print:hidden">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-sm font-semibold">
          <p>{t("credits")}</p>
          <Link href="/licenses" className="underline underline-offset-4">
            {t("licenses")}
          </Link>
        </div>
      </footer>
    </div>
  );
}
