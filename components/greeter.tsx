"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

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

const reactions = ["hello", "catch", "record"] as const;

// Someone who reacts when touched, and has something to say. It is only a wink:
// keyboards and screen readers pass by.
export function Greeter({ act, className, ...outfit }: GreeterProps) {
  const t = useTranslations("cast");
  const [touches, setTouches] = useState(0);
  const [isTalking, setTalking] = useState(false);
  const who = act.split(":")[0] as Who;
  const reaction = reactions[(touches - 1) % reactions.length];

  useEffect(() => {
    if (!isTalking) return;
    const timer = setTimeout(() => setTalking(false), 3500);
    return () => clearTimeout(timer);
  }, [isTalking, touches]);

  return (
    <button
      type="button"
      tabIndex={-1}
      aria-hidden
      onClick={() => {
        setTouches(touches + 1);
        setTalking(true);
      }}
      className={cn("relative block cursor-pointer outline-none", className)}
    >
      <Character
        take={touches}
        act={touches ? `${who}:${reaction}` : act}
        then={act}
        className="size-full"
        {...outfit}
      />
      {isTalking && (
        <span
          key={`says-${touches}`}
          // Beside the head, where nothing of the page can end up on top.
          className="pointer-events-none absolute right-[96%] bottom-[56%] z-20 w-max max-w-44 origin-bottom-right animate-pop inked rounded-br-md bg-card px-3.5 py-2 text-left text-sm font-bold lg:right-[104%] lg:max-w-xs"
        >
          {t(`${who}.${reaction}`)}
        </span>
      )}
    </button>
  );
}
