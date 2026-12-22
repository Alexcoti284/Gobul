import { ChevronLeft } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

export function BackLink<T extends string>({
  href,
  children,
}: {
  href: Route<T>;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="-ml-2 inline-flex min-h-11 items-center gap-1 rounded-xl px-2 font-extrabold text-turquoise-dark hover:bg-turquoise-1"
    >
      <ChevronLeft aria-hidden className="size-5" strokeWidth={3} />
      {children}
    </Link>
  );
}
