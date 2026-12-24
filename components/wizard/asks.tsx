import type { ReactNode } from "react";

import { Character } from "@/components/character";

type AsksProps = {
  who?: "gobul" | "remo";
  // Whoever asks nods each time this changes to something.
  answer?: string;
  children: ReactNode;
};

// The question of a step, in a speech bubble next to who asks it.
export function Asks({ who = "gobul", answer, children }: AsksProps) {
  return (
    <div className="flex items-end gap-4 sm:gap-6">
      <Character
        key={answer}
        act={answer ? `${who}:nod` : `${who}:idle`}
        className="-ml-1 size-28 sm:size-36"
      />
      <div className="relative mb-6 min-w-0 rounded-2xl border-[1.5px] border-line bg-card px-5 py-4 max-sm:flex-1">
        <svg
          aria-hidden
          viewBox="0 0 14 20"
          className="absolute bottom-6 -left-[13.5px] h-5 w-3.5"
        >
          <path className="fill-line" d="M14 0v20L0 14Z" />
          <path className="fill-card" d="M14 3v14.500L3.500 13.500Z" />
        </svg>
        {children}
      </div>
    </div>
  );
}
