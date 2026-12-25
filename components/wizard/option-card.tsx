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
        "flex min-h-16 raised cursor-pointer items-center gap-4 rounded-2xl border-2 border-edge bg-card p-4 text-lg font-extrabold [--edge:--theme(--color-edge)] hover:bg-mist has-checked:border-teal-edge has-checked:bg-teal-1 has-checked:[--edge:--theme(--color-teal-edge)] has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-sea-bright",
        className,
      )}
    >
      <input type="radio" className="sr-only" {...props} />
      {children}
    </label>
  );
}
