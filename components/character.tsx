"use client";

import { useEffect, useRef, type ComponentProps } from "react";

import type { Act, State, Who } from "@/data/characters";
import type { Hat, Skin } from "@/data/rewards";
import { cn } from "@/lib/utils";

import { Cranc, cranc } from "./cast/cranc";
import { Gavina, gavina } from "./cast/gavina";
import { Gobul, gobul } from "./cast/gobul";
import { start, type Move, type Moves } from "./cast/move";
import { Pua, pua } from "./cast/pua";
import { Rumbo, rumbo } from "./cast/rumbo";
import { useWardrobe } from "./wardrobe";

const moves: Record<Who, Moves> = { gobul, gavina, cranc, pua, rumbo };

const moveOf = (act: Act) => {
  const [who, gesture] = act.split(":") as [Who, State];
  return moves[who][gesture];
};

type CharacterProps = Omit<ComponentProps<"svg">, "children"> & {
  act: Act;
  then?: Act; // what follows a gesture that ends, instead of waiting
  hat?: Hat; // of someone else's Gobul: yours wears what you chose
  skin?: Skin;
};

// Someone of the cast, always doing something. Give it another "key" to see the
// same gesture again.
export function Character({
  act,
  then,
  hat,
  skin,
  className,
  ...props
}: CharacterProps) {
  const drawing = useRef<SVGSVGElement>(null);
  const wardrobe = useWardrobe();
  const who = act.split(":")[0] as Who;

  useEffect(() => {
    const element = drawing.current!;
    let playing: Animation[] = [];
    const stop = () => {
      for (const animation of playing) animation.cancel();
    };

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const move = moveOf(act);
      playing = start(element, move);
      for (const animation of playing) {
        animation.pause();
        animation.currentTime = move.still * 1000;
      }
      return stop;
    }

    async function perform(move: Move, times = move.loops ? Infinity : 1) {
      const before = playing;
      playing = start(element, move, times);
      for (const animation of before) animation.cancel();
      await playing[0].finished;
    }

    async function live() {
      const { idle, whims } = moves[who];
      await perform(moveOf(act));
      if (then) await perform(moveOf(then));
      for (let last: Move | undefined; ;) {
        await perform(idle, 2);
        const others = whims.filter((whim) => whim !== last);
        last = others[Math.floor(Math.random() * others.length)] ?? idle;
        await perform(last);
      }
    }
    // A gesture that is cut short rejects, and that is all.
    live().catch(() => {});

    // Nobody is looking at what is out of the screen.
    const observer = new IntersectionObserver(([{ isIntersecting }]) => {
      for (const animation of playing) {
        if (!isIntersecting) animation.pause();
        else if (animation.playState === "paused") animation.play();
      }
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      stop();
    };
  }, [act, then, who]);

  return (
    <svg
      ref={drawing}
      viewBox="0 -8 256 256"
      aria-hidden
      className={cn("size-28 shrink-0 overflow-visible text-deep", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="8"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {who === "gobul" && (
        <Gobul hat={hat ?? wardrobe.hat} skin={skin ?? wardrobe.skin} />
      )}
      {who === "gavina" && <Gavina />}
      {who === "cranc" && <Cranc />}
      {who === "pua" && <Pua />}
      {who === "rumbo" && <Rumbo />}
    </svg>
  );
}
