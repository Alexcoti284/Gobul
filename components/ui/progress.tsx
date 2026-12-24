"use client";

import * as ProgressPrimitive from "@radix-ui/react-progress";

import { cn } from "@/lib/utils";

type ProgressProps = { value: number; label: string; className?: string };

export function Progress({ value, label, className }: ProgressProps) {
  return (
    <ProgressPrimitive.Root
      value={value}
      aria-label={label}
      className={cn(
        "relative h-3.5 w-full overflow-hidden rounded-md bg-line",
        className,
      )}
    >
      <ProgressPrimitive.Indicator
        className="relative h-full w-full rounded-md bg-teal transition-transform duration-700 ease-out after:absolute after:inset-x-1.5 after:top-0.75 after:h-1 after:rounded-sm after:bg-white/40"
        style={{ transform: `translateX(-${100 - value}%)` }}
      />
    </ProgressPrimitive.Root>
  );
}
