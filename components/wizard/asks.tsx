import type { ReactNode } from "react";

import { Character } from "@/components/character";
import type { Who } from "@/data/characters";

type AsksProps = {
  who?: Who;
  // Whoever asks nods each time this changes to something.
  answer?: string;
  children: ReactNode;
};

// The question of a step, in a speech bubble next to who asks it.
export function Asks({ who = "gobul", answer, children }: AsksProps) {
  return (
    <div className="flex items-end gap-4 sm:gap-6">
      <Character
        take={answer}
        act={answer ? `${who}:catch` : `${who}:idle`}
        className="-ml-1 size-28 sm:size-36"
      />
      <div className="relative mb-6 min-w-0 inked bg-card px-5 py-4 max-sm:flex-1">
        <svg
          aria-hidden
          viewBox="0 0 16 20"
          className="absolute bottom-6 -left-[15px] h-5 w-4"
        >
          <path
            className="fill-card stroke-pen"
            d="M16 1.5 2 14 16 18.5"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>
        {children}
      </div>
    </div>
  );
}
