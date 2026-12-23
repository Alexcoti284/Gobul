import type { ReactNode } from "react";

import { Mascot } from "@/components/mascot";

type MascotAsksProps = {
  // The mascot nods each time this changes to something.
  answer?: string;
  children: ReactNode;
};

// The question of a step, in a speech bubble next to the mascot.
export function MascotAsks({ answer, children }: MascotAsksProps) {
  return (
    <div className="flex items-end">
      <Mascot
        key={answer}
        gesture={answer ? "nod" : "idle"}
        className="-mt-7 -ml-3"
      />
      <div className="relative mb-5 min-w-0 rounded-3xl border-2 border-sand-3 bg-card px-5 py-4 before:absolute before:bottom-6 before:-left-2 before:size-3.5 before:rotate-45 before:border-b-2 before:border-l-2 before:border-sand-3 before:bg-card max-sm:flex-1">
        {children}
      </div>
    </div>
  );
}
