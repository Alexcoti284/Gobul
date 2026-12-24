import { Plus } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { ActiveTripBar } from "@/components/active-trip-bar";
import { Icon } from "@/components/icon";
import { NavLink } from "@/components/nav-link";
import { navLinks } from "@/config/nav";

const profileSections = navLinks
  .filter(({ onProfile }) => onProfile)
  .map(({ href }) => href);

const itemClass =
  "group flex min-h-16 flex-col items-center justify-center gap-0.5 text-xs font-semibold text-soft";
const activeClass = "is-active font-bold text-teal-dark";
const iconClass =
  "flex h-9 w-14 items-center justify-center rounded-xl group-[.is-active]:bg-teal-1";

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
        className="border-t-[1.5px] border-line bg-card pb-[env(safe-area-inset-bottom)]"
      >
        <ul className="mx-auto grid max-w-lg grid-cols-5">
          <li>
            <NavLink
              href="/feed"
              className={itemClass}
              activeClassName={activeClass}
            >
              <span className={iconClass}>
                <Icon name="home" />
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
                <Icon name="bestiary" />
              </span>
              {t("bestiary")}
            </NavLink>
          </li>
          <li>
            <Link
              href="/log"
              className="group flex min-h-16 flex-col items-center justify-end gap-0.5 pb-2 text-xs font-bold text-ink"
            >
              <Gem />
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
                <Icon name="spots" />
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
                <Icon name="profile" />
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

// The main button, cut like a stone.
function Gem() {
  return (
    <span className="relative -mt-7 mb-0.5 block size-15 transition-transform duration-75 group-active:translate-y-1">
      <svg aria-hidden viewBox="0 0 60 64" className="size-full">
        <path
          className="fill-teal-edge"
          d="M18 6h24l15 15v20L42 56H18L3 41V21Z"
          transform="translate(0 5)"
        />
        <path className="fill-teal" d="M18 4h24l15 15v22L42 56H18L3 41V19Z" />
        <path className="fill-white/30" d="M18 4h24L30 16Z" />
        <path className="fill-white/18" d="M18 4 30 16 14 26 3 19Z" />
        <path className="fill-white/10" d="M42 4 30 16l16 10 11-7Z" />
        <path className="fill-deep/12" d="M57 19v22L46 26Z" />
        <path className="fill-deep/16" d="M57 41 42 56 46 26Z" />
        <path className="fill-deep/8" d="M3 41 18 56 14 26Z" />
      </svg>
      <Plus
        aria-hidden
        className="absolute top-1/2 left-1/2 size-8 -translate-1/2 text-deep"
        strokeWidth={3.2}
      />
    </span>
  );
}
