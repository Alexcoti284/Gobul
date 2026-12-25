import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

const tones = {
  teal: "border-teal bg-teal",
  sun: "border-sun bg-sun",
  coral: "border-coral bg-coral",
};

type ResultCardProps = {
  tone: keyof typeof tones;
  label: string;
  children: ReactNode;
};

export function ResultCard({ tone, label, children }: ResultCardProps) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-1 flex-col rounded-3xl border-2",
        tones[tone],
      )}
    >
      <p className="px-2 py-1.5 text-center text-sm font-extrabold text-deep">
        {label}
      </p>
      <div className="flex flex-1 items-center justify-center rounded-[1.375rem] bg-card px-2 py-5 text-center font-display text-xl leading-tight font-semibold sm:text-2xl">
        {children}
      </div>
    </div>
  );
}
