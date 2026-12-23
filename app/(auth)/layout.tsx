import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { LocaleSwitcher } from "@/components/locale-switcher";
import { Logo } from "@/components/logo";
import { Mascot } from "@/components/mascot";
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
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex h-20 w-full max-w-6xl items-center justify-between gap-2 px-4 sm:gap-4">
        <Link href="/" className="rounded-2xl">
          <Logo />
        </Link>
        <div className="flex items-center gap-2">
          <LocaleSwitcher short />
          <ThemeToggle />
        </div>
      </header>
      <main className="mx-auto w-full max-w-md flex-1 px-4 pt-6 sm:pt-10">
        {children}
      </main>
      {/* The mascot looks out of the water. */}
      <div className="relative mt-6 flex h-40 shrink-0 justify-center overflow-hidden">
        <Mascot gesture="hello" className="-mt-10 size-56" />
        <div className="absolute inset-x-0 bottom-0 text-water">
          <Wave moving className="-mb-px" />
          <div className="h-8 bg-water" />
        </div>
      </div>
    </div>
  );
}
