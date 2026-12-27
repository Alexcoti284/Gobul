import { CircleAlert } from "lucide-react";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

// What went wrong, next to where it did.
export function Alert({ className, children, ...props }: ComponentProps<"p">) {
  return (
    <p
      role="alert"
      className={cn(
        "flex items-center gap-3 inked bg-coral-1 p-4 text-left font-bold text-pretty text-coral-dark [--pen:--theme(--color-coral-dark)]",
        className,
      )}
      {...props}
    >
      <CircleAlert aria-hidden className="size-5 shrink-0" />
      {children}
    </p>
  );
}
