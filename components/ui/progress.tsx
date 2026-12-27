"use client";

import * as ProgressPrimitive from "@radix-ui/react-progress";

import { cn } from "@/lib/utils";

type ProgressProps = { value: number; label: string; className?: string };

export function Progress({ value, label, className }: ProgressProps) {
  return (
    <ProgressPrimitive.Root
      value={value}
      aria-label={label}
      className={cn("h-5 w-full overflow-hidden inked bg-card", className)}
    >
      <ProgressPrimitive.Indicator
        className={cn(
          "size-full border-deep bg-teal transition-transform duration-700 ease-out",
          value < 100 && "border-r-[2.5px]",
        )}
        style={{ transform: `translateX(-${100 - value}%)` }}
      />
    </ProgressPrimitive.Root>
  );
}
