import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { Afloat, Backdrop, Panorama, Rays } from "@/components/landing/stills";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-switcher";
import { getCurrentUser } from "@/lib/auth";

export default async function AuthLayout({
  children,
}: {
  children: ReactNode;
}) {
  if (await getCurrentUser()) redirect("/feed");

  return (
    <div className="grid min-h-dvh grid-cols-1 grid-rows-[auto_1fr_auto] lg:grid-cols-2 lg:grid-rows-[auto_1fr]">
      <header className="flex h-20 items-center justify-between gap-2 px-4 max-[22rem]:px-2 lg:px-10">
        <Link href="/" className="rounded-2xl">
          <Logo />
        </Link>
        <div className="flex items-center gap-2">
          <LocaleSwitcher short />
          <ThemeToggle />
        </div>
      </header>
      <main className="mx-auto w-full max-w-md px-4 pt-6 lg:self-center lg:pt-0 lg:pb-24">
        {children}
      </main>
      <div className="relative isolate mt-4 h-80 overflow-hidden [--boat:17rem] [--water:15rem] max-lg:mask-t-from-80% lg:sticky lg:top-0 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:h-dvh lg:[--boat:min(38vw,64svh)] lg:[--water:68svh]">
        {/* Only the top of a deeper sea. */}
        <div className="absolute inset-x-0 top-0 h-[170svh]">
          <Backdrop />
          <Rays />
          <Panorama name="sea" className="top-(--water)" />
          <Afloat
            name="boat"
            className="left-1/2 -ml-[calc(var(--boat)*0.47)] w-(--boat) animate-rock"
          />
        </div>
      </div>
    </div>
  );
}
