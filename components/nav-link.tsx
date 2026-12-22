"use client";

import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type NavLinkProps<T extends string> = {
  href: Route<T>;
  // Other sections that are reached from this one.
  sections?: string[];
  children: ReactNode;
  className: string;
  activeClassName: string;
};

export function NavLink<T extends string>({
  href,
  sections = [],
  children,
  className,
  activeClassName,
}: NavLinkProps<T>) {
  const pathname = usePathname();
  const isHere = pathname === href || pathname.startsWith(`${href}/`);
  const active = isHere || sections.includes(pathname);

  return (
    <Link
      href={href}
      aria-current={isHere ? "page" : active ? "true" : undefined}
      className={cn(className, active && activeClassName)}
    >
      {children}
    </Link>
  );
}
