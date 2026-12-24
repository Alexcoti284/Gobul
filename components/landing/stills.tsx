import type { CSSProperties, ReactNode } from "react";

import {
  columns,
  panoramas,
  seaStops,
  stages,
  stars,
  type Mood,
  type PanoramaName,
  type StageName,
} from "@/lib/landing/layout";
import { cn } from "@/lib/utils";

// The pictures of the landing, drawn from the same scene that then comes alive.
// Whoever uses them sets --water, where the sea starts, and --boat, the width of
// the boat. "group/live" is the LiveScene around, if there is one.
const moods = ["light", "dark"] as const;

/** Both go in, and the theme chooses. */
const both = (image: (mood: Mood) => string) =>
  ({ "--day": image("light"), "--night": image("dark") }) as CSSProperties;
const themed = "bg-(image:--day) dark:bg-(image:--night)";
const picture = (name: StageName | PanoramaName) =>
  both((mood) => `url(/art/landing/${name}-${mood}.webp)`);

/** The sky down to --water, and from there the sea to the end of the box. */
export function Backdrop() {
  return (
    <>
      <div
        aria-hidden
        className={cn(
          "absolute inset-x-0 top-0 -z-20 h-(--water) overflow-hidden",
          themed,
        )}
        style={both(
          (mood) => `linear-gradient(${columns[mood].sky.join(", ")})`,
        )}
      >
        <svg
          viewBox="0 0 1600 900"
          preserveAspectRatio="xMidYMin slice"
          className="hidden size-full fill-white dark:block"
        >
          {stars.map(({ x, y, size, opacity }) => (
            <path
              key={x}
              d={`M${x} ${y - size}l${size} ${size}-${size} ${size}-${size}-${size}z`}
              opacity={opacity}
            />
          ))}
        </svg>
        <Moon className="absolute top-[calc(var(--water)-var(--boat)*0.64)] left-[8%] hidden w-[calc(var(--boat)*0.13)] dark:block aside:top-[max(17%,5.5rem)] aside:right-[13%] aside:left-auto" />
      </div>
      <div
        aria-hidden
        data-sea
        className={cn(
          "absolute inset-x-0 top-(--water) bottom-0 -z-20",
          themed,
        )}
        style={both((mood) => {
          const stops = columns[mood].sea.map(
            (color, i) => `${color} ${seaStops[i] * 100}%`,
          );
          return `linear-gradient(${stops.join(", ")})`;
        })}
      />
    </>
  );
}

/** With its seas. Its light on the water needs to know where it is. */
function Moon({ className }: { className: string }) {
  return (
    <svg data-moon viewBox="-50 -50 100 100" className={className}>
      <path
        fill="#dfe6df"
        d="M-15-48 18-47 42-26 49 5 37 33 9 49-23 44-44 23-49-8-38-33Z"
      />
      <path
        fill="#f1f3ea"
        d="M-15-48 18-47 6-20-22-14-38-33ZM-38-33-22-14-49-8Z"
      />
      <path
        fill="#c3cfd0"
        d="M49 5 37 33 9 49 22 19ZM9 49-23 44-6 26 22 19ZM42-26 49 5 28-3Z"
      />
      <path
        fill="#b9c7c9"
        d="M-27-1-15-9-1-6 4 5-6 15-19 13ZM6-23 16-28 23-21 15-15ZM-30 21-22 22-23 30-31 28Z"
      />
      <path
        fill="#a9babf"
        d="M-27-1-15-9-1-6-14-3ZM6-23 16-28 23-21 14-24ZM-30 21-22 22-25 24Z"
      />
    </svg>
  );
}

/** The sun that gets into the water: where each ray starts and ends, from side
 *  to side. Half of them fade while the others shine. */
const rays = [
  [
    [6, 11, 34, 20],
    [38, 46, 78, 60],
    [70, 78, 116, 98],
  ],
  [
    [22, 24.5, 45, 38],
    [58, 60, 84, 78],
    [88, 90, 120, 113],
  ],
];
export function Rays() {
  return (
    <div
      aria-hidden
      className="absolute inset-x-0 top-(--water) -z-10 h-[115svh] overflow-clip"
    >
      {rays.map((group, i) => (
        <div
          key={i}
          className="absolute inset-0 animate-shimmer"
          style={{ animationDelay: `${i * -7}s` }}
        >
          {group.map(([a, b, c, d]) => (
            <div
              key={a}
              className="absolute inset-0 bg-linear-to-b from-transparent via-white/13 via-12% to-transparent dark:via-white/6"
              style={{
                clipPath: `polygon(${a}% 0, ${b}% 0, ${c}% 100%, ${d}% 100%)`,
              }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

/** From side to side: its zero goes at the top of the box around. */
export function Panorama({
  name,
  className,
}: {
  name: PanoramaName;
  className?: string;
}) {
  const { size, zero } = panoramas[name];
  return (
    <div
      aria-hidden
      className={cn(
        "absolute left-1/2 -z-10 w-[max(100%,calc(var(--boat)*3.184))] bg-size-[100%_100%] transition-opacity delay-500",
        themed,
        className,
      )}
      style={{
        ...picture(name),
        aspectRatio: size.join(" / "),
        translate: `-50% ${-zero[1] * 100}%`,
      }}
    />
  );
}

/** What is at the height of --water: Gobul in his boat, and the cape. */
export function Afloat({
  name,
  className,
  children,
}: {
  name: "boat" | "cape";
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div
      data-stage={name}
      className={cn("absolute top-(--water) -translate-y-full", className)}
      style={{ aspectRatio: stages[name].size.join(" / ") }}
    >
      <div
        aria-hidden
        className={cn(
          "absolute inset-0 -z-10 bg-size-[100%_100%] transition-opacity delay-500 group-data-live/live:opacity-0",
          themed,
        )}
        style={picture(name)}
      />
      {children}
    </div>
  );
}

/** The place for something of the scene. */
export function Stage({
  name,
  className,
  children,
}: {
  name: StageName;
  className?: string;
  children?: ReactNode;
}) {
  const { size, zero } = stages[name];
  return (
    <div
      data-stage={name}
      className={cn("relative", className)}
      style={{ aspectRatio: size.join(" / ") }}
    >
      {moods.map((mood) => (
        // eslint-disable-next-line @next/next/no-img-element -- already small
        <img
          key={mood}
          src={`/art/landing/${name}-${mood}.webp`}
          alt=""
          width={1000}
          height={Math.round((1000 * size[1]) / size[0])}
          loading="lazy"
          className={cn(
            "size-full group-data-[live=all]/live:hidden",
            mood === "light" ? "dark:hidden" : "hidden dark:block",
            name === "spot" && "mask-t-from-85% mask-b-from-60%",
          )}
        />
      ))}
      {/* The rest of the line that holds it. */}
      {!zero[1] && (
        <span
          aria-hidden
          className="absolute bottom-full h-14 w-[1.5px] -translate-x-1/2 bg-linear-to-t from-white/60 to-transparent group-data-[live=all]/live:hidden"
          style={{ left: `${zero[0] * 100}%` }}
        />
      )}
      {children}
    </div>
  );
}

/** Where the sea ends: the sand and, under it, the end of the page. */
export function Ground({ children }: { children: ReactNode }) {
  return (
    <div className="relative pt-[calc(var(--boat)*0.275)]">
      <div
        aria-hidden
        className={cn("absolute inset-0 -z-20", themed)}
        style={both((mood) => {
          const color = columns[mood].soil.at(-1);
          return `linear-gradient(${color}, ${color})`;
        })}
      />
      <Panorama
        name="seabed"
        className="top-0 group-data-[live=all]/live:opacity-0"
      />
      {children}
    </div>
  );
}
