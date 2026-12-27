"use client";

import { useEffect, useRef, type ComponentProps, type Key } from "react";

import type { Act, State, Who } from "@/data/characters";
import type { Hat, Skin } from "@/data/rewards";
import { cn } from "@/lib/utils";

import { Candil, candil } from "./cast/candil";
import { Cranc, cranc } from "./cast/cranc";
import { Gavina, gavina } from "./cast/gavina";
import { Gobul, gobul } from "./cast/gobul";
import type { Moves } from "./cast/moves";
import { Rumbo, rumbo } from "./cast/rumbo";
import type { Move } from "./ink/move";
import { makePuppet, sleep, wake, type Puppet } from "./ink/puppet";
import { useWardrobe } from "./wardrobe";

const moves: Record<Who, Moves> = { gobul, gavina, cranc, candil, rumbo };

const moveOf = (act: Act) => {
  const [who, gesture] = act.split(":") as [Who, State];
  return moves[who][gesture];
};

/** What was asked for and, after that, waiting. */
function* live(act: Act, then?: Act): Generator<Move, never> {
  const { idle, whims } = moves[act.split(":")[0] as Who];
  yield moveOf(act);
  if (then) yield moveOf(then);
  for (let last: Move | undefined; ;) {
    yield idle;
    yield idle;
    const others = whims.filter((whim) => whim !== last);
    last = others[Math.floor(Math.random() * others.length)];
    yield last;
  }
}

type CharacterProps = Omit<ComponentProps<"svg">, "children"> & {
  act: Act;
  then?: Act; // what follows a gesture that ends, instead of waiting
  take?: Key; // another one makes the same gesture start again
  hat?: Hat; // of someone else's Gobul: yours wears what you chose
  skin?: Skin;
};

// Someone of the cast, always doing something.
export function Character({
  act,
  then,
  take,
  hat: theirHat,
  skin: theirSkin,
  className,
  ...props
}: CharacterProps) {
  const drawing = useRef<SVGSVGElement>(null);
  const puppet = useRef<Puppet>(null);
  const wardrobe = useWardrobe();
  const who = act.split(":")[0] as Who;
  const { hat, skin } = {
    hat: theirHat ?? wardrobe.hat,
    skin: theirSkin ?? wardrobe.skin,
  };

  // Its drawing changes with what it wears.
  useEffect(() => {
    const svg = drawing.current!;
    const made = makePuppet(svg);
    puppet.current = made;
    const observer = new IntersectionObserver(([{ isIntersecting }]) =>
      isIntersecting ? wake(made) : sleep(made),
    );
    observer.observe(svg);
    return () => {
      observer.disconnect();
      sleep(made);
      made.remove();
    };
  }, [who, hat, skin]);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches)
      puppet.current!.hold(moveOf(act));
    else puppet.current!.play(live(act, then));
  }, [act, then, take, hat, skin]);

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
      {who === "gobul" && <Gobul hat={hat} skin={skin} />}
      {who === "gavina" && <Gavina />}
      {who === "cranc" && <Cranc />}
      {who === "candil" && <Candil />}
      {who === "rumbo" && <Rumbo />}
    </svg>
  );
}
