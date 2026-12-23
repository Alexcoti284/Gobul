import { Plus } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { Logo } from "@/components/logo";
import { NavLink } from "@/components/nav-link";
import { PixelIcon } from "@/components/pixel-icon";
import { ThemeToggle } from "@/components/theme-switcher";
import { UserAvatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { navLinks } from "@/config/nav";
import type { CurrentUser } from "@/lib/auth";

export function Sidebar({ user }: { user: CurrentUser }) {
  const t = useTranslations("nav");

  return (
    <nav
      aria-label={t("main")}
      className="fixed inset-y-0 left-0 hidden w-64 flex-col overflow-y-auto border-r-2 border-sand-2 bg-card px-4 py-6 lg:flex"
    >
      <Link href="/feed" className="rounded-2xl px-2">
        <Logo />
      </Link>

      <Button size="lg" className="mt-6" asChild>
        <Link href="/log">
          <Plus aria-hidden strokeWidth={3} />
          {t("log")}
        </Link>
      </Button>

      <ul className="mt-6 flex flex-1 flex-col gap-1">
        {navLinks.map(({ key, href }) => (
          <li key={key}>
            <NavLink
              href={href}
              className="flex min-h-12 items-center gap-3 rounded-2xl border-2 border-transparent px-3 font-extrabold text-soft hover:bg-sand-1"
              activeClassName="border-turquoise-2 bg-turquoise-1 text-turquoise-dark hover:bg-turquoise-1"
            >
              <span className="flex w-8 justify-center">
                <PixelIcon name={key} />
              </span>
              {t(key)}
            </NavLink>
          </li>
        ))}
      </ul>

      <div className="mt-4 flex items-center gap-1">
        <NavLink
          href={`/u/${user.username}`}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl border-2 border-transparent p-2 hover:bg-sand-1"
          activeClassName="border-turquoise-2 bg-turquoise-1 hover:bg-turquoise-1"
        >
          <UserAvatar user={user} />
          <span className="min-w-0">
            <span className="block truncate font-extrabold">{user.name}</span>
            <span className="block truncate text-sm text-soft">
              {t("profile")}
            </span>
          </span>
        </NavLink>
        <ThemeToggle className="border-0 bg-transparent" />
      </div>
    </nav>
  );
}
