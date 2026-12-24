import { Plus } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { Icon } from "@/components/icon";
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
  "flex items-center gap-3 rounded-2xl px-3 text-navy-soft transition-colors hover:bg-navy-2/60 hover:text-white";
const activeClass = "bg-navy-2 text-white hover:bg-navy-2";

export function Sidebar({ user, trip, chests }: SidebarProps) {
  const t = useTranslations();

  return (
    <nav
      aria-label={t("nav.main")}
      className="fixed inset-y-0 left-0 isolate hidden w-64 flex-col overflow-y-auto bg-navy px-3 py-5 text-white lg:flex"
    >
      {/* The bottom of the sea, under everything else. */}
      <span
        aria-hidden
        className="absolute inset-x-0 bottom-0 -z-10 h-72 bg-[url(/art/places/reef-dark.webp)] mask-[linear-gradient(transparent,#000_85%)] bg-size-[auto_100%] bg-position-[58%_100%] opacity-70"
      />
      <Link href="/feed" className="rounded-2xl px-2">
        <Logo />
      </Link>

      <div className="mt-5 flex flex-col gap-4 px-1">
        {trip && (
          <Link
            href={`/trips/${trip.id}`}
            className="flex min-h-12 items-center gap-3 rounded-2xl bg-navy-2 px-3 font-semibold hover:bg-navy-2/70"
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
        {navLinks.map(({ key, href }) => (
          <li key={key}>
            <NavLink
              href={href}
              className={`${linkClass} min-h-11 font-semibold`}
              activeClassName={activeClass}
            >
              <Icon name={key} />
              <span className="flex-1">{t(`nav.${key}`)}</span>
              {key === "chest" && chests > 0 && (
                <span className="rounded-lg bg-sun px-2 text-sm font-bold text-deep">
                  <span className="sr-only">{t("rewards.waiting")} </span>
                  {chests}
                </span>
              )}
            </NavLink>
          </li>
        ))}
      </ul>

      <div className="flex items-center gap-1 rounded-2xl bg-navy/85">
        <NavLink
          href={`/u/${user.username}`}
          className={`${linkClass} min-w-0 flex-1 px-2 py-2`}
          activeClassName={activeClass}
        >
          <UserAvatar user={user} />
          <span className="min-w-0">
            <span className="block truncate font-bold text-white">
              {user.name}
            </span>
            <span className="block truncate text-sm">{t("nav.profile")}</span>
          </span>
        </NavLink>
        <ThemeToggle className="border-0 bg-transparent hover:bg-navy-2" />
      </div>
    </nav>
  );
}
