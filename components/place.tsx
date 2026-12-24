import type { CSSProperties, ReactNode } from "react";

import type { Act } from "@/data/characters";
import type { Hat, Skin } from "@/data/rewards";
import { cn } from "@/lib/utils";

import { Letters } from "./letters";
import { Greeter } from "./greeter";

// The pictures of public/art/places, 2400 × 560, and the point to keep in view
// when there is no room for all of it: from 0, the left, to 1, the right.
const places = {
  bay: 0.74,
  pier: 0.78,
  reef: 0.68,
  islands: 0.6,
  deck: 0.68,
  stacks: 0.89,
  podium: 0.72,
  cave: 0.83,
  beach: 0.78,
};
export type PlaceName = keyof typeof places;

/** A picture that changes with the theme and fills its box. */
export function Scenery({
  name,
  className,
}: {
  name: PlaceName;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "absolute inset-0 bg-sea-2 bg-(image:--day) bg-cover dark:bg-(image:--night)",
        className,
      )}
      style={
        {
          "--day": `url(/art/places/${name}-light.webp)`,
          "--night": `url(/art/places/${name}-dark.webp)`,
          backgroundPosition: `${places[name] * 100}% 60%`,
        } as CSSProperties
      }
    />
  );
}

/** The ground of the page, in facets. It hides the end of a picture. */
export function Shore({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 2000 80"
      preserveAspectRatio="xMidYMax slice"
      className={cn("absolute inset-x-0 bottom-0 h-20 w-full", className)}
    >
      <path
        className="fill-paper"
        d="M0 24 130 10 290 22 430 6 610 18 760 9 930 24 1090 14 1240 26 1420 8 1580 20 1730 11 1880 23 2000 14V80H0Z"
      />
      <path
        className="fill-white/55 dark:fill-white/4"
        d="M130 10 290 22 210 46ZM430 6 610 18 500 44ZM760 9 930 24 830 48ZM1090 14 1240 26 1150 47ZM1420 8 1580 20 1490 45ZM1730 11 1880 23 1800 46Z"
      />
      <path
        className="fill-edge/35 dark:fill-shade/45"
        d="M0 24 130 10 60 44ZM290 22 430 6 360 40ZM610 18 760 9 680 41ZM930 24 1090 14 1010 43ZM1240 26 1420 8 1330 42ZM1580 20 1730 11 1660 41ZM1880 23 2000 14 1950 42Z"
      />
    </svg>
  );
}

type PlaceProps = {
  name: PlaceName;
  title: string;
  text?: string;
  act: Act; // who receives you
  hat?: Hat; // when it is someone else's Gobul
  skin?: Skin;
  image?: ReactNode; // before the title
  low?: boolean; // for pages where something else has to be in view
  children?: ReactNode; // buttons
};

// The top of each section: where it happens and who takes care of it.
export function Place({
  name,
  title,
  text,
  image,
  low,
  children,
  ...greeter
}: PlaceProps) {
  return (
    <header
      data-full
      className="relative isolate -mt-6 overflow-x-clip lg:-mt-10"
    >
      <div
        className={cn(
          "relative h-52",
          low ? "max-sm:h-44 lg:h-56" : "sm:h-64 lg:h-76 2xl:h-88",
        )}
      >
        <Scenery name={name} />
        <Shore />
      </div>
      <div className="columns-page">
        <div className="relative -mt-14 flex min-h-13 items-end justify-between gap-4">
          <div className="flex min-w-0 items-end gap-4">
            {image}
            <div className="min-w-0">
              <h1 className="text-3xl leading-tight break-words sm:text-4xl lg:text-5xl">
                <Letters>{title}</Letters>
              </h1>
              {text && <p className="mt-1 text-pretty text-soft">{text}</p>}
            </div>
          </div>
          <Greeter
            {...greeter}
            className={cn(
              "absolute right-0 bottom-full -mb-2 size-32 sm:size-40 lg:right-6",
              !low && "lg:size-52",
            )}
          />
          {children && (
            <div className="flex shrink-0 items-center gap-3">{children}</div>
          )}
        </div>
      </div>
    </header>
  );
}
