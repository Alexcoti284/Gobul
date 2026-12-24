import type { ReactNode } from "react";

import { Icon } from "@/components/icon";
import type { IconName } from "@/data/icons";

type ResultCardProps = { icon: IconName; label: string; children: ReactNode };

export function ResultCard({ icon, label, children }: ResultCardProps) {
  return (
    <div className="flex min-w-0 flex-1 flex-col items-center card px-2 py-3 text-center">
      <Icon name={icon} className="size-11" />
      <p className="mt-1 text-sm font-semibold text-soft">{label}</p>
      <div className="flex flex-1 items-center font-display text-lg leading-tight font-bold sm:text-xl">
        {children}
      </div>
    </div>
  );
}
