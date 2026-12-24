import type { Route } from "next";
import Link from "next/link";

import { cn } from "@/lib/utils";

type TabsProps = {
  label: string;
  tabs: { href: string; label: string; active: boolean }[];
};

// Links that switch what a page shows. The choice lives in the address.
export function Tabs({ label, tabs }: TabsProps) {
  return (
    <nav
      aria-label={label}
      className="flex w-fit flex-wrap gap-1 rounded-2xl border-[1.5px] border-line bg-card p-1"
    >
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href as Route}
          scroll={false}
          aria-current={tab.active ? "page" : undefined}
          className={cn(
            "inline-flex min-h-10 items-center rounded-xl px-4 text-sm",
            tab.active
              ? "bg-teal-1 font-bold text-teal-dark"
              : "font-semibold text-soft hover:bg-mist hover:text-ink",
          )}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
