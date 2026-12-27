import type { ReactNode } from "react";

import { Lighthouse } from "@/components/lighthouse";
import { SpeciesArt } from "@/components/species-art";
import type { SpeciesId } from "@/data/catalog";
import { cn } from "@/lib/utils";

// The pieces of the home page. What carries data-near lights up when the mouse
// or a finger comes close, and what carries data-shy moves away: see dive.tsx.

/** Always the same numbers, from 0 to 1, that look like chance. */
const chance = (i: number, n: number) =>
  Math.abs(Math.sin((i + 1) * n) * 9973) % 1;
const percent = (value: number) => `${Math.round(value * 100)}%`;

function Lights({ count, className }: { count: number; className: string }) {
  return Array.from({ length: count }, (_, i) => (
    <span
      key={i}
      data-near
      className={cn(
        "absolute hidden size-1.5 [scale:calc(1+var(--near,0))] rounded-full opacity-[calc(0.3+var(--near,0)*0.7)] transition-[opacity,scale] duration-500 dark:block",
        className,
      )}
      style={{
        left: percent(chance(i, 12.9)),
        top: percent(chance(i, 78.2)),
      }}
    />
  ));
}

/** What there is in the sky at night, over the boat. */
export function NightSky() {
  return (
    <div aria-hidden className="absolute inset-x-0 top-0 h-2/3">
      <Lights count={18} className="bg-white" />
      <span className="absolute top-0 left-[6%] hidden size-12 rounded-full bg-white lg:top-[8%] lg:size-20 dark:block" />
    </div>
  );
}

/** The gulls of the day, over the boat. */
export function Gulls() {
  return [
    { left: "4%", top: "16%", width: "3rem", delay: "0s" },
    { left: "14%", top: "4%", width: "2rem", delay: "-3s" },
    { left: "56%", top: "2%", width: "2.5rem", delay: "-6s" },
  ].map(({ delay, ...place }) => (
    <svg
      key={delay}
      viewBox="0 0 60 24"
      aria-hidden
      className="absolute animate-glide stroke-ink dark:hidden"
      style={{ ...place, animationDelay: delay }}
      fill="none"
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 14C12 4 24 4 30 18C36 4 48 4 56 14" />
    </svg>
  ));
}

/** The lighthouse on its cape. At night its light goes round. */
export function Cape({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("relative aspect-6/5", className)}>
      <span className="absolute top-[24%] left-[42%] hidden dark:block">
        <span
          data-beam
          className="group/beam absolute -top-20 block h-40 w-[42rem] origin-left transition-[rotate] duration-500"
        >
          <span className="block size-full origin-left animate-beam bg-sun/20 [mask-image:linear-gradient(to_right,#000_40%,transparent)] [clip-path:polygon(0_46%,100%_0,100%_100%,0_54%)] group-data-aimed/beam:animate-none" />
        </span>
      </span>
      <Lighthouse isLit={false} className="absolute h-[86%] w-[84%]" />
      <svg
        viewBox="0 0 240 60"
        className="absolute bottom-0 w-full overflow-visible stroke-deep"
        strokeWidth="6"
        strokeLinejoin="round"
      >
        <path
          className="fill-sand"
          d="M4 64C10 34 34 18 70 16H140C172 18 180 34 200 40S230 50 236 64Z"
        />
      </svg>
    </div>
  );
}

type SchoolProps = {
  id: SpeciesId;
  count: number;
  width: number; // of each one, in rem
  seconds?: number; // to cross the page
  start?: number; // how much of the way has gone by, from 0 to 1
  color: string;
};

/** Shapes that cross the page together. */
export function School({
  id,
  count,
  width,
  seconds = 48,
  start = 0,
  color,
}: SchoolProps) {
  const rows = count > 2 ? 3 : count;
  return (
    <ul
      aria-hidden
      className="absolute top-0 left-0 animate-swim"
      style={{
        width: `${(width * 1.25 * count) / rows + width * 0.8}rem`,
        height: `${width * 0.55 * rows}rem`,
        animationDuration: `${seconds}s`,
        animationDelay: `${-start * seconds}s`,
      }}
    >
      {Array.from({ length: count }, (_, i) => (
        <li
          key={i}
          data-shy
          className="absolute transition-[translate] duration-700 ease-out"
          style={{
            width: `${width}rem`,
            left: `${Math.floor(i / rows) * width * 1.25 + (i % rows) * width * 0.4}rem`,
            top: `${(i % rows) * width * 0.55}rem`,
          }}
        >
          <span
            className="block animate-wag"
            style={{ animationDelay: `${-chance(i, 4.1)}s` }}
          >
            <SpeciesArt id={id} silhouette className={color} />
          </span>
        </li>
      ))}
    </ul>
  );
}

export function Jellyfish({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 110"
      aria-hidden
      data-near
      className={cn(
        "absolute w-14 animate-pulse-up overflow-visible fill-white stroke-white opacity-[calc(0.35+var(--near,0)*0.55)] transition-opacity duration-500",
        className,
      )}
      strokeWidth="5"
      strokeLinecap="round"
    >
      <path
        className="stroke-none"
        d="M4 46C4 18 20 4 40 4S76 18 76 46C70 54 64 54 58 47C52 54 46 54 40 47C34 54 28 54 22 47C16 54 10 54 4 46Z"
      />
      <path
        fill="none"
        d="M22 60C16 72 28 82 21 96M40 60C34 74 46 86 39 104M58 60C52 72 64 82 57 96"
      />
    </svg>
  );
}

export function Bubbles({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("absolute", className)}>
      {[10, 16, 7].map((size, i) => (
        <span
          key={size}
          className="absolute animate-bubble rounded-full border-2 border-white opacity-0"
          style={{
            width: size,
            height: size,
            left: i * 14,
            animationDelay: `${i * 1.6}s`,
          }}
        />
      ))}
    </span>
  );
}

const Plankton = () => <Lights count={16} className="bg-sun" />;

/** A piece of open water between two texts. */
export function Water({
  className,
  children,
}: {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div data-scene className={cn("relative h-36 lg:h-44", className)}>
      <Plankton />
      {children}
    </div>
  );
}

const ink = {
  fill: "none",
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

/** Where the line goes through. */
const Knot = ({ className }: { className: string }) => (
  <span data-knot className={cn("absolute top-0 w-0", className)} />
);

/** A bass that cannot resist a lure. On a phone it comes from the left, because
 *  the line goes down by the right. */
export function Lure() {
  return (
    <div
      aria-hidden
      data-scene
      className="relative aspect-5/3 w-full max-lg:-scale-x-100"
    >
      <Knot className="left-0 lg:left-[8%]" />
      <div className="absolute top-0 left-0 w-[18%] origin-top-left animate-sway lg:left-[8%]">
        <svg
          viewBox="0 0 90 150"
          {...ink}
          className="w-full origin-top-left animate-jerk overflow-visible stroke-deep"
          strokeWidth="6"
        >
          <path
            d="M0 0C0 30 60 10 60 46"
            className="stroke-white"
            strokeWidth="3"
          />
          <path
            className="fill-sun"
            d="M60 46C76 58 78 92 60 116C42 92 44 58 60 46Z"
          />
          <path
            className="fill-coral"
            d="M60 46C69 53 74 66 74 80H46C46 66 51 53 60 46Z"
          />
          <path d="M60 66h.01" strokeWidth="11" />
          <path d="M60 116V130C60 142 44 142 44 130" strokeWidth="5" />
        </svg>
      </div>
      <Fish
        id="dicentrarchus-labrax"
        className="top-[17%] left-[13%] animate-strike lg:left-[21%]"
        turn="animate-strike-turn"
      />
    </div>
  );
}

/** And a bream that makes up its mind little by little. */
export function Worm() {
  return (
    <div aria-hidden data-scene className="relative aspect-5/3 w-full">
      <Knot className="left-full lg:left-[92%]" />
      <div className="absolute top-0 right-0 w-[18%] origin-top-right animate-sway lg:right-[8%]">
        <svg
          viewBox="0 0 90 150"
          {...ink}
          className="w-full origin-top-right animate-twitch overflow-visible stroke-deep"
          strokeWidth="6"
        >
          <path
            d="M90 0C90 30 30 10 30 56"
            className="stroke-white"
            strokeWidth="3"
          />
          <path d="M30 56V104C30 124 54 124 54 104" strokeWidth="5" />
          <path d="M30 72C16 84 44 96 30 112S20 130 30 138" strokeWidth="19" />
          <path
            className="stroke-coral"
            d="M30 72C16 84 44 96 30 112S20 130 30 138"
            strokeWidth="8"
          />
        </svg>
      </div>
      <Fish
        id="sparus-aurata"
        className="top-[22%] right-[13%] animate-nibble lg:right-[21%]"
        turn="animate-nibble-turn"
      />
    </div>
  );
}

function Fish({
  id,
  className,
  turn,
}: {
  id: SpeciesId;
  className: string;
  turn: string;
}) {
  return (
    <div className={cn("absolute w-[52%]", className)}>
      <div className={turn}>
        <div className="animate-wag">
          <SpeciesArt id={id} />
        </div>
      </div>
    </div>
  );
}

/** A picture that hangs from the line, and the ring that holds it. */
export function Picture({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div aria-hidden data-knot data-scene className={className}>
      <div className="origin-top animate-swing">
        <span className="mx-auto -mb-1 block size-5 rounded-full border-4 border-white" />
        <div className="relative rounded-4xl border-8 border-white outline-[2.5px] outline-deep">
          {children}
        </div>
      </div>
    </div>
  );
}
