import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/utils";

type OptionCardProps = Omit<ComponentProps<"input">, "type"> & {
  children: ReactNode;
};

// A big radio button. The whole card can be pressed.
export function OptionCard({ children, className, ...props }: OptionCardProps) {
  return (
    <label
      className={cn(
        "flex min-h-16 raised cursor-pointer items-center gap-4 rounded-3xl border-2 border-sand-3 bg-card p-4 text-lg font-extrabold [--edge:var(--color-sand-3)] hover:bg-sand-1 has-checked:border-turquoise-edge has-checked:bg-turquoise-1 has-checked:[--edge:var(--color-turquoise-edge)] has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-sea-bright",
        className,
      )}
    >
      <input type="radio" className="sr-only" {...props} />
      {children}
    </label>
  );
}
