import type { ReactNode } from "react";

import type { IconName } from "@/data/icons";
import { cn } from "@/lib/utils";

import { Icon } from "./icon";

// A number with its label, inside a <dl>.
export function Fact({
  label,
  icon,
  note,
  className,
  children,
}: {
  label: string;
  icon?: IconName;
  note?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("flex flex-col card p-4", className)}>
      <dt className="text-sm font-semibold text-soft">{label}</dt>
      <dd className="mt-0.5 flex items-end justify-between font-display text-xl font-bold">
        <span className={cn(icon && "text-3xl")}>
          {children}
          {note && (
            <span className="block font-sans text-xs font-medium text-soft">
              {note}
            </span>
          )}
        </span>
        {/* It gets smaller when a long number needs the room. */}
        {icon && (
          <Icon
            name={icon}
            className="-mt-4 -mr-1 -mb-1 aspect-square h-auto w-12 min-w-0 shrink"
          />
        )}
      </dd>
    </div>
  );
}
