"use client";

import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type NavLinkProps<T extends string> = {
  href: Route<T>;
  children: ReactNode;
  className: string;
  activeClassName: string;
};

export function NavLink<T extends string>({
  href,
  children,
  className,
  activeClassName,
}: NavLinkProps<T>) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(className, active && activeClassName)}
    >
      {children}
    </Link>
  );
}
