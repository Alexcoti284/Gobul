import Link from "next/link";
import type { ReactNode } from "react";

import { LocaleSwitcher } from "@/components/locale-switcher";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-switcher";

export default function MarketingLayout({ children }: { children: ReactNode }) {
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
      {children}
    </div>
  );
}
