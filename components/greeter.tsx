"use client";

import { useState } from "react";

import type { Act, Who } from "@/data/characters";
import type { Hat, Skin } from "@/data/rewards";
import { cn } from "@/lib/utils";

import { Character } from "./character";

type GreeterProps = {
  act: Act;
  hat?: Hat;
  skin?: Skin;
  className?: string;
};

// Someone who reacts when touched. It is only a wink: keyboards and screen
// readers pass by.
export function Greeter({ act, className, ...outfit }: GreeterProps) {
  const [touches, setTouches] = useState(0);
  const who = act.split(":")[0] as Exclude<Who, "chest">;
  const reaction = (["hello", "jump", "cheer"] as const)[(touches - 1) % 3];

  return (
    <button
      type="button"
      tabIndex={-1}
      aria-hidden
      onClick={() => setTouches(touches + 1)}
      className={cn("block cursor-pointer", className)}
    >
      <Character
        key={touches}
        act={touches ? `${who}:${reaction}` : act}
        then={act}
        className="size-full"
        {...outfit}
      />
    </button>
  );
}
