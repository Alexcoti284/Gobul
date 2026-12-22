import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

// A number with its label, inside a <dl>.
export function Fact({
  label,
  note,
  className,
  children,
}: {
  label: string;
  note?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex flex-col rounded-3xl border-2 border-sand-2 bg-white p-4",
        className,
      )}
    >
      <dt className="text-sm font-bold text-soft">{label}</dt>
      <dd className="mt-1 font-display text-xl font-semibold">
        {children}
        {note && (
          <span className="block font-sans text-xs font-semibold text-soft">
            {note}
          </span>
        )}
      </dd>
    </div>
  );
}
