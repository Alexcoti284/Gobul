import { Plus } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { Logo } from "@/components/logo";
import { NavLink } from "@/components/nav-link";
import { ThemeToggle } from "@/components/theme-switcher";
import { Timer } from "@/components/timer";
import { UserAvatar, type Face } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { navGroups } from "@/config/nav";

type SidebarProps = {
  user: Face & { username: string };
  trip: { id: string; startedAt: Date } | null;
  chests: number; // waiting to be opened
};

const linkClass =
  "flex items-center gap-3 rounded-ink border-[2.5px] border-transparent hover:bg-mist";
const activeClass = "border-pen bg-teal-1 hover:bg-teal-1";

export function Sidebar({ user, trip, chests }: SidebarProps) {
  const t = useTranslations();

  return (
    <nav
      aria-label={t("nav.main")}
      className="ruled-r fixed inset-y-0 left-0 z-40 hidden w-64 bg-card lg:block"
    >
      <div className="flex h-full flex-col overflow-y-auto px-4 py-5">
        <Link href="/feed" className="rounded-2xl px-2">
          <Logo />
        </Link>

        <div className="mt-5 flex flex-col gap-4">
          {trip && (
            <Link
              href={`/trips/${trip.id}`}
              className="flex min-h-12 items-center gap-3 rounded-ink border-[2.5px] border-pen bg-teal-1 px-3 font-extrabold text-teal-dark hover:bg-teal-2"
            >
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

        <div className="mt-5 mb-4 flex flex-1 flex-col gap-4">
          {navGroups.map((links) => (
            <ul
              key={links[0].key}
              className="ruled-b relative pb-4 before:bg-line last:pb-0 last:before:hidden"
            >
              {links.map(({ key, href, icon: Icon }) => (
                <li key={key}>
                  <NavLink
                    href={href}
                    className={`${linkClass} min-h-11 px-2.5 font-extrabold`}
                    activeClassName={activeClass}
                  >
                    <Icon />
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
          ))}
        </div>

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
      </div>
    </nav>
  );
}
