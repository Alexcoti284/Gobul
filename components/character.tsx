"use client";

import { useEffect, useRef, type ComponentProps, type Key } from "react";

import type { Act, State, Who } from "@/data/characters";
import { skins, whoOf, type Hat, type Skin } from "@/data/rewards";
import { prefersStill } from "@/lib/motion";
import { cn } from "@/lib/utils";

import { Body } from "./cast/body";
import { candil } from "./cast/candil";
import { cranc } from "./cast/cranc";
import { gavina } from "./cast/gavina";
import { gobul } from "./cast/gobul";
import type { Moves } from "./cast/moves";
import { rumbo } from "./cast/rumbo";
import type { Move } from "./ink/move";
import { bringToLife, type Puppet } from "./ink/puppet";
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
  hat?: Hat; // when it goes with someone else: yours wears what you chose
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
  const yours = useWardrobe();
  const who = act.split(":")[0] as Who;
  // The rest go as always, and Gobul never takes off the hat of the logo.
  const usual = {
    hat: who === "gobul" ? ("felt" as const) : undefined,
    skin: skins[who][0],
  };
  const outfit = whoOf(yours.skin) === who ? yours : usual;
  const hat = theirHat ?? outfit.hat;
  const skin = theirSkin ?? outfit.skin;

  // Its drawing changes with what it wears.
  useEffect(() => {
    const made = bringToLife(drawing.current!);
    puppet.current = made;
    return made.remove;
  }, [who, hat, skin]);

  useEffect(() => {
    puppet.current!.play(live(act, then));
    if (prefersStill()) puppet.current!.hold();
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
      <Body who={who} hat={hat} skin={skin} />
    </svg>
  );
}
