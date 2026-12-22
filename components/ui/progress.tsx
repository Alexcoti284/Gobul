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
        "relative h-4 w-full overflow-hidden rounded-full bg-sand-2",
        className,
      )}
    >
      <ProgressPrimitive.Indicator
        className="relative h-full w-full rounded-full bg-turquoise transition-transform duration-500 ease-out after:absolute after:inset-x-3 after:top-1 after:h-1 after:rounded-full after:bg-white/45"
        style={{ transform: `translateX(-${100 - value}%)` }}
      />
    </ProgressPrimitive.Root>
  );
}
