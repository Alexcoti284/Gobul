import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { LocaleSwitcher } from "@/components/locale-switcher";
import { Logo } from "@/components/logo";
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
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 py-4">
        <Link href="/" className="rounded-2xl">
          <Logo />
        </Link>
        <LocaleSwitcher />
      </header>
      <main className="mx-auto w-full max-w-md flex-1 px-4 py-8">
        {children}
      </main>
      <div className="text-turquoise">
        <Wave />
        <div className="h-10 bg-turquoise" />
      </div>
    </div>
  );
}
