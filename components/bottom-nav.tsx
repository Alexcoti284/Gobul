import { BookOpen, House, MapPin, Plus, User } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { ActiveTripBar } from "@/components/active-trip-bar";
import { NavLink } from "@/components/nav-link";
import { navLinks } from "@/config/nav";

const profileSections = navLinks
  .filter(({ onProfile }) => onProfile)
  .map(({ href }) => href);

const itemClass =
  "group flex min-h-16 flex-col items-center justify-center gap-0.5 text-xs font-extrabold text-soft";
const activeClass = "is-active text-teal-dark";
const iconClass =
  "flex h-8 w-14 items-center justify-center rounded-full group-[.is-active]:bg-teal-1 [&_svg]:size-6";

type BottomNavProps = {
  username: string;
  trip: { id: string; startedAt: Date } | null;
  chests: number;
};

export function BottomNav({ username, trip, chests }: BottomNavProps) {
  const t = useTranslations("nav");

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 lg:hidden">
      {trip && <ActiveTripBar trip={trip} />}
      <nav
        aria-label={t("main")}
        className="border-t-2 border-line bg-card pb-[env(safe-area-inset-bottom)]"
      >
        <ul className="mx-auto grid max-w-lg grid-cols-5">
          <li>
            <NavLink
              href="/feed"
              className={itemClass}
              activeClassName={activeClass}
            >
              <span className={iconClass}>
                <House aria-hidden strokeWidth={2.4} />
              </span>
              {t("home")}
            </NavLink>
          </li>
          <li>
            <NavLink
              href="/bestiary"
              className={itemClass}
              activeClassName={activeClass}
            >
              <span className={iconClass}>
                <BookOpen aria-hidden strokeWidth={2.4} />
              </span>
              {t("bestiary")}
            </NavLink>
          </li>
          <li>
            <Link
              href="/log"
              className="flex min-h-16 flex-col items-center justify-end gap-0.5 pb-2 text-xs font-extrabold text-ink"
            >
              <span className="-mt-6 mb-1 flex size-14 raised items-center justify-center rounded-full bg-teal text-deep [--edge:--theme(--color-teal-edge)]">
                <Plus aria-hidden className="size-8" strokeWidth={3} />
              </span>
              {t("log")}
            </Link>
          </li>
          <li>
            <NavLink
              href="/spots"
              className={itemClass}
              activeClassName={activeClass}
            >
              <span className={iconClass}>
                <MapPin aria-hidden strokeWidth={2.4} />
              </span>
              {t("spots")}
            </NavLink>
          </li>
          <li>
            <NavLink
              href={`/u/${username}`}
              sections={profileSections}
              className={itemClass}
              activeClassName={activeClass}
            >
              <span className={`relative ${iconClass}`}>
                <User aria-hidden strokeWidth={2.4} />
                {/* Chests are inside. */}
                {chests > 0 && (
                  <span
                    aria-hidden
                    className="absolute top-0.5 right-2.5 size-3 rounded-full border-2 border-card bg-sun-edge"
                  />
                )}
              </span>
              {t("profile")}
            </NavLink>
          </li>
        </ul>
      </nav>
    </div>
  );
}
