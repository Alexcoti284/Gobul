import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { Boat } from "@/components/landing/boat";
import { NightSky } from "@/components/landing/scenery";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-switcher";
import { Wave } from "@/components/wave";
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
      <div className="relative mt-4 flex h-80 flex-col justify-end overflow-hidden bg-sky lg:sticky lg:top-0 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:h-dvh">
        <div className="absolute inset-x-6 top-24 bottom-0">
          <NightSky />
        </div>
        <Boat className="relative mx-auto w-72 lg:w-[min(34vw,70svh)]" />
        <Wave className="relative -mt-7 h-7 shrink-0 text-water-1" />
        <div className="relative h-16 shrink-0 bg-water-1 lg:h-[24svh]" />
      </div>
    </div>
  );
}
