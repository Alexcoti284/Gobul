import { Plus } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { Logo } from "@/components/logo";
import { NavLink } from "@/components/nav-link";
import { ThemeToggle } from "@/components/theme-switcher";
import { Timer } from "@/components/timer";
import { UserAvatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { navLinks } from "@/config/nav";
import type { CurrentUser } from "@/lib/auth";

type SidebarProps = {
  user: CurrentUser;
  trip: { id: string; startedAt: Date } | null;
  chests: number; // waiting to be opened
};

const linkClass =
  "flex items-center gap-3 rounded-2xl border-2 border-transparent hover:bg-mist";
const activeClass = "border-teal-2 bg-teal-1 text-teal-dark hover:bg-teal-1";

export function Sidebar({ user, trip, chests }: SidebarProps) {
  const t = useTranslations();

  return (
    <nav
      aria-label={t("nav.main")}
      className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col overflow-y-auto border-r-2 border-line bg-card px-4 py-5 lg:flex"
    >
      <Link href="/feed" className="rounded-2xl px-2">
        <Logo />
      </Link>

      <div className="mt-5 flex flex-col gap-4">
        {trip && (
          <Link
            href={`/trips/${trip.id}`}
            className="flex min-h-12 items-center gap-3 rounded-2xl bg-teal-1 px-3 font-extrabold text-teal-dark hover:bg-teal-2"
          >
            <span
              aria-hidden
              className="size-2.5 animate-pulse rounded-full bg-teal"
            />
            <span className="flex-1 text-sm">{t("trip.inProgress")}</span>
            <Timer since={trip.startedAt} />
          </Link>
        )}
        <Button size="lg" asChild>
          <Link href="/log">
            <Plus aria-hidden strokeWidth={3} />
            {t("nav.log")}
          </Link>
        </Button>
      </div>

      <ul className="mt-6 mb-4 flex flex-1 flex-col gap-0.5">
        {navLinks.map(({ key, href, icon: Icon }) => (
          <li key={key}>
            <NavLink
              href={href}
              className={`${linkClass} min-h-11 px-3 font-extrabold text-soft`}
              activeClassName={activeClass}
            >
              <Icon aria-hidden className="size-6" strokeWidth={2.4} />
              <span className="flex-1">{t(`nav.${key}`)}</span>
              {key === "chest" && chests > 0 && (
                <span className="rounded-full bg-sun px-2.5 text-sm text-deep">
                  <span className="sr-only">{t("rewards.waiting")} </span>
                  {chests}
                </span>
              )}
            </NavLink>
          </li>
        ))}
      </ul>

      <div className="flex items-center gap-1">
        <NavLink
          href={`/u/${user.username}`}
          className={`${linkClass} min-w-0 flex-1 p-2`}
          activeClassName={activeClass}
        >
          <UserAvatar user={user} />
          <span className="min-w-0">
            <span className="block truncate font-extrabold text-ink">
              {user.name}
            </span>
            <span className="block truncate text-sm text-soft">
              {t("nav.profile")}
            </span>
          </span>
        </NavLink>
        <ThemeToggle className="border-0" />
      </div>
    </nav>
  );
}
