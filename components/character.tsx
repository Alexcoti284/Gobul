"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

import parts from "@/data/art/characters.json";
import { whims, type Act, type Who } from "@/data/characters";
import type { Hat, Skin } from "@/data/rewards";
import { cn } from "@/lib/utils";

import { useWardrobe } from "./wardrobe";

// Each character is a handful of flat pictures cut from its 3D model, and each
// gesture says where to put them: scripts/build-art.ts works all of it out.
type Part = {
  name: string;
  at: number[]; // left, top, width and height, from 0 to 1 of the whole
  sheet?: number[]; // size and position of the background; the hat has its own
  hidden?: boolean; // in some gestures only
};
export type Move = {
  seconds: number;
  loop: boolean;
  still: number; // the moment that says the most, from 0 to 1
  parts: Record<string, number[][]>; // offset, x, y, a, b, c, d, opacity
};

const loadMove = async (act: Act): Promise<Move> =>
  (await import(`@/data/art/moves/${act.replace(":", "-")}.json`)).default;

const loadPicture = (url: string) => {
  const image = new Image();
  image.src = url;
  return image.decode().catch(() => {});
};

function start(root: HTMLElement, { seconds, parts }: Move, times: number) {
  return ([...root.children] as HTMLElement[]).flatMap((part) => {
    const track = parts[part.dataset.part!];
    part.style.display = track ? "" : "none";
    if (!track) return [];
    return part.animate(
      track.map(([offset, x, y, a, b, c, d, opacity]) => ({
        offset,
        opacity,
        transform: `translate(${x}%, ${y}%) matrix(${a}, ${b}, ${c}, ${d}, 0, 0)`,
      })),
      {
        duration: seconds * 1000,
        iterations: times,
        fill: "both",
      },
    );
  });
}

type CharacterProps = {
  act: Act;
  then?: Act; // what follows a gesture that ends; the chest just stays open
  hat?: Hat; // of someone else's Gobul: yours wears what you chose
  skin?: Skin;
  move?: Move; // for the page that has to work without a connection
  onEnd?: () => void;
  className?: string;
};

// Someone of the cast, always doing something. Give it another "key" to see the
// same gesture again.
export function Character({
  act,
  then,
  hat,
  skin,
  move: given,
  onEnd,
  className,
}: CharacterProps) {
  const root = useRef<HTMLSpanElement>(null);
  const playing = useRef<Animation[]>([]);
  const lastWhim = useRef<Act>(undefined);
  const [{ given: asked, now }, setNow] = useState({ given: act, now: act });
  if (asked !== act) setNow({ given: act, now: act });
  const wardrobe = useWardrobe();

  const who = act.split(":")[0] as Who;

  const sheet = `/art/characters/${who === "gobul" ? `gobul-${skin ?? wardrobe.skin}` : who}.webp`;
  const hatUrl =
    who === "gobul" ? `/art/hats/${hat ?? wardrobe.hat}.webp` : undefined;

  // The last one that was given, without starting the gesture again.
  const end = useRef(onEnd);
  useEffect(() => {
    end.current = onEnd;
  });

  // Waits for the pictures, or a slow connection would miss the beginning.
  useEffect(() => {
    const element = root.current!;
    let isGone = false;
    let observer: IntersectionObserver | undefined;

    const idle = `${who}:idle` as Act;
    const own = whims[who].map((name) => `${who}:${name}` as Act);
    const isWhim = own.includes(now);
    const isIdle = now === idle || isWhim;

    /** What comes after this gesture. An open chest just stays open. */
    function following() {
      if (now === act && then && !isIdle && then !== act) return then;
      if (who === "chest") return;
      if (now !== idle) return idle;
      const others = own.filter((one) => one !== lastWhim.current);
      return others[Math.floor(Math.random() * others.length)];
    }

    async function play() {
      const [move] = await Promise.all([
        given ?? loadMove(now),
        loadPicture(sheet),
        hatUrl && loadPicture(hatUrl),
      ]);
      if (isGone) return;
      const times = isWhim ? 1 : now === idle ? 2 : move.loop ? Infinity : 1;
      const animations = start(element, move, times);
      for (const animation of playing.current) animation.cancel();
      playing.current = animations;

      const next = times < Infinity ? following() : undefined;
      const finish = () => {
        if (isGone) return;
        if (isWhim) lastWhim.current = now;
        if (now === act && !isIdle) end.current?.();
        if (next) setNow({ given: act, now: next });
      };

      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        for (const animation of animations) {
          animation.pause();
          animation.currentTime = move.still * move.seconds * 1000;
        }
        if (!isIdle && !move.loop) setTimeout(finish, move.seconds * 1000);
        return;
      }

      if (next) void loadMove(next);
      animations[0].addEventListener("finish", finish);
      // Nobody is looking at what is out of the screen.
      observer = new IntersectionObserver(([entry]) => {
        for (const animation of animations) {
          if (!entry.isIntersecting) animation.pause();
          else if (animation.playState === "paused") animation.play();
        }
      });
      observer.observe(element);
    }

    void play();
    return () => {
      isGone = true;
      observer?.disconnect();
    };
  }, [act, now, then, who, sheet, hatUrl, given]);

  return (
    <span
      key={who}
      ref={root}
      aria-hidden
      className={cn("relative block size-28 shrink-0", className)}
      style={
        {
          "--sheet": `url(${sheet})`,
          "--hat": hatUrl && `url(${hatUrl})`,
        } as CSSProperties
      }
    >
      {(parts[who] as Part[]).map(({ name, at, sheet, hidden }) => (
        <span
          key={name}
          data-part={name}
          className="absolute origin-top-left bg-no-repeat"
          style={{
            left: `${at[0] * 100}%`,
            top: `${at[1] * 100}%`,
            width: `${at[2] * 100}%`,
            height: `${at[3] * 100}%`,
            backgroundImage: sheet ? "var(--sheet)" : "var(--hat)",
            backgroundSize: sheet ? `${sheet[0]}% ${sheet[1]}%` : "100% 100%",
            backgroundPosition: sheet && `${sheet[2]}% ${sheet[3]}%`,
            opacity: hidden ? 0 : undefined,
          }}
        />
      ))}
    </span>
  );
}
