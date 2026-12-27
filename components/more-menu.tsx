"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { navLinks } from "@/config/nav";
import { cn } from "@/lib/utils";

import { MoreIcon } from "./icons";
import { ThemeToggle } from "./theme-switcher";
import { UserAvatar } from "./ui/avatar";
import { Dialog, DialogContent, DialogTrigger } from "./ui/dialog";

type MoreMenuProps = {
  user: { username: string; name: string; avatar: string | null };
  chests: number; // waiting to be opened
  className: string;
  activeClassName: string;
};

const tileClass =
  "relative flex size-full flex-col items-center gap-1.5 card px-1 py-3 text-center text-sm leading-tight font-extrabold aria-[current]:bg-teal-1";

// On phones, the sections that do not fit in the bar.
export function MoreMenu({
  user,
  chests,
  className,
  activeClassName,
}: MoreMenuProps) {
  const t = useTranslations();
  const pathname = usePathname();
  const [isOpen, setOpen] = useState(false);
  const profile = `/u/${user.username}` as const;
  const links = navLinks.filter(({ onBar }) => !onBar);
  const isHere =
    pathname === profile || links.some(({ href }) => href === pathname);
  const waiting = chests > 0 && (
    <>
      <span className="sr-only">{t("rewards.waiting")} </span>
      {chests}
    </>
  );

  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      <DialogTrigger
        className={cn(
          "relative cursor-pointer",
          className,
          isHere && activeClassName,
        )}
      >
        <MoreIcon />
        {t("nav.more")}
        {waiting && (
          <span className="absolute top-1 right-1/2 -mr-8 rounded-full border-2 border-deep bg-sun px-1.5 text-deep">
            {waiting}
          </span>
        )}
      </DialogTrigger>
      <DialogContent sheet title={t("nav.more")}>
        <ul className="grid grid-cols-3 gap-3">
          <li>
            <Link
              href={profile}
              onClick={() => setOpen(false)}
              aria-current={pathname === profile ? "page" : undefined}
              className={tileClass}
            >
              <UserAvatar user={user} className="size-9" />
              {t("nav.profile")}
            </Link>
          </li>
          {links.map(({ key, href, icon: Icon }) => (
            <li key={key}>
              <Link
                href={href}
                onClick={() => setOpen(false)}
                aria-current={pathname === href ? "page" : undefined}
                className={tileClass}
              >
                <Icon className="size-9" />
                {t(`nav.${key}`)}
                {key === "chest" && waiting && (
                  <span className="absolute -top-2 -right-1 rounded-full border-2 border-deep bg-sun px-2 text-deep">
                    {waiting}
                  </span>
                )}
              </Link>
            </li>
          ))}
          <li>
            <ThemeToggle className={tileClass} withName />
          </li>
        </ul>
      </DialogContent>
    </Dialog>
  );
}
