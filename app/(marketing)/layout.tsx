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
      <header className="relative z-10 mx-auto flex h-20 w-full max-w-[74rem] items-center justify-between gap-2 px-4 max-[22rem]:px-2 sm:gap-4 lg:px-10 print:hidden">
        <Link href="/" className="rounded-2xl">
          <Logo />
        </Link>
        <div className="flex items-center gap-2">
          <LocaleSwitcher short />
          <ThemeToggle />
        </div>
      </header>
      <main className="flex flex-1 flex-col">{children}</main>
      <footer className="bg-navy text-navy-soft print:hidden">
        <div className="mx-auto flex max-w-[74rem] flex-wrap items-center justify-between gap-4 px-4 py-7 lg:px-10">
          <p>{t("credits")}</p>
          <p className="flex gap-6 font-semibold text-white underline underline-offset-4">
            <Link href="/credits">{t("models")}</Link>
            <Link href="/licenses">{t("licenses")}</Link>
          </p>
        </div>
      </footer>
    </div>
  );
}
