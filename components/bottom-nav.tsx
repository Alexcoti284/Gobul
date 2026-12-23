import { Plus } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { NavLink } from "@/components/nav-link";
import { PixelIcon } from "@/components/pixel-icon";
import { navLinks } from "@/config/nav";

const profileSections = navLinks
  .filter(({ onProfile }) => onProfile)
  .map(({ href }) => href);

const itemClass =
  "group flex min-h-16 flex-col items-center justify-center gap-0.5 text-xs font-extrabold text-soft";
const activeClass = "text-turquoise-dark is-active";
const iconClass =
  "flex h-9 w-14 items-center justify-center rounded-full group-[.is-active]:bg-turquoise-1";

export function BottomNav({ username }: { username: string }) {
  const t = useTranslations("nav");

  return (
    <nav
      aria-label={t("main")}
      className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-sand-2 bg-card pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        <li>
          <NavLink
            href="/feed"
            className={itemClass}
            activeClassName={activeClass}
          >
            <span className={iconClass}>
              <PixelIcon name="home" />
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
              <PixelIcon name="bestiary" />
            </span>
            {t("bestiary")}
          </NavLink>
        </li>
        <li>
          <Link
            href="/log"
            className="flex min-h-16 flex-col items-center justify-end gap-0.5 pb-2 text-xs font-extrabold text-ink"
          >
            <span className="-mt-6 mb-1 flex size-14 raised items-center justify-center rounded-full bg-turquoise text-deep [--edge:var(--color-turquoise-edge)]">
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
              <PixelIcon name="spots" />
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
            <span className={iconClass}>
              <PixelIcon name="people" />
            </span>
            {t("profile")}
          </NavLink>
        </li>
      </ul>
    </nav>
  );
}
