import { Plus } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { ActiveTripBar } from "@/components/active-trip-bar";
import { MoreMenu } from "@/components/more-menu";
import { NavLink } from "@/components/nav-link";
import { navLinks } from "@/config/nav";
import type { CurrentUser } from "@/lib/auth";

const itemClass =
  "group flex min-h-16 w-full flex-col items-center justify-center gap-0.5 text-xs font-extrabold text-soft [&>svg]:h-8 [&>svg]:w-14 [&>svg]:rounded-ink [&>svg]:py-0.5";
const activeClass = "text-ink [&>svg]:bg-teal-1";

type BottomNavProps = {
  user: CurrentUser;
  trip: { id: string; startedAt: Date } | null;
  chests: number;
};

export function BottomNav({ user, trip, chests }: BottomNavProps) {
  const t = useTranslations("nav");
  const [before, after] = [["home", "trips"], ["bestiary"]].map((keys) =>
    navLinks
      .filter(({ key }) => keys.includes(key))
      .map(({ key, href, icon: Icon }) => (
        <li key={key}>
          <NavLink
            href={href}
            className={itemClass}
            activeClassName={activeClass}
          >
            <Icon />
            {t(key)}
          </NavLink>
        </li>
      )),
  );

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 lg:hidden">
      {trip && <ActiveTripBar trip={trip} />}
      <nav
        aria-label={t("main")}
        className="border-t-2 border-pen bg-card pb-[env(safe-area-inset-bottom)]"
      >
        <ul className="mx-auto grid max-w-lg grid-cols-5">
          {before}
          <li>
            <Link
              href="/log"
              className="flex min-h-16 flex-col items-center justify-end gap-0.5 pb-2 text-xs font-extrabold text-ink"
            >
              <span className="-mt-6 mb-1 flex size-14 raised items-center justify-center rounded-full bg-teal text-deep [--pen:--theme(--color-deep)]">
                <Plus aria-hidden className="size-8" strokeWidth={3} />
              </span>
              {t("log")}
            </Link>
          </li>
          {after}
          <li>
            <MoreMenu
              user={{
                username: user.username,
                name: user.name,
                avatar: user.avatar,
              }}
              chests={chests}
              className={itemClass}
              activeClassName={activeClass}
            />
          </li>
        </ul>
      </nav>
    </div>
  );
}
