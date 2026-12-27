import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Several numbers on the same sheet. The grid has to end up full. */
export function Facts({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) {
  return (
    <dl className={cn("grid card gap-0.5 overflow-hidden bg-line", className)}>
      {children}
    </dl>
  );
}

/** A number with its label. */
export function Fact({
  label,
  note,
  children,
}: {
  label: string;
  note?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col bg-card p-4">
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
