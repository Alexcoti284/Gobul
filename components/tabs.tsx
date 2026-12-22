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
    <nav aria-label={label} className="flex flex-wrap gap-2">
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href as Route}
          scroll={false}
          aria-current={tab.active ? "page" : undefined}
          className={cn(
            "inline-flex min-h-11 items-center rounded-full border-2 px-4 text-sm font-extrabold",
            tab.active
              ? "border-turquoise-edge bg-turquoise-1 text-turquoise-dark"
              : "border-sand-3 bg-white hover:bg-sand-1",
          )}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
