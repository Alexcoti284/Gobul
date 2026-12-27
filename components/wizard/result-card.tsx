import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

const tones = {
  teal: "bg-teal",
  sun: "bg-sun",
  coral: "bg-coral",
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
        "flex min-w-0 flex-1 flex-col overflow-hidden rounded-sheet border-[2.5px] border-pen",
        tones[tone],
      )}
    >
      <p className="px-2 py-1.5 text-center text-sm font-extrabold text-deep">
        {label}
      </p>
      <div className="flex flex-1 items-center justify-center border-t-[2.5px] border-pen bg-card px-2 py-5 text-center font-display text-xl leading-tight font-semibold sm:text-2xl">
        {children}
      </div>
    </div>
  );
}
