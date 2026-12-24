import type { CSSProperties, ReactNode } from "react";

import {
  columns,
  panoramas,
  seaStops,
  stages,
  type Mood,
  type PanoramaName,
  type StageName,
} from "@/lib/landing/layout";
import { cn } from "@/lib/utils";

// The pictures of the landing, drawn from the same scene that then comes alive.
// Whoever uses them sets --water, where the sea starts, and --boat, the width
// of the boat. "group/live" is the LiveScene around, if there is one.
const moods = ["light", "dark"] as const;

/** Both go in, and the theme chooses. */
const both = (image: (mood: Mood) => string) =>
  ({ "--day": image("light"), "--night": image("dark") }) as CSSProperties;
const themed = "bg-(image:--day) dark:bg-(image:--night)";
const picture = (name: StageName | PanoramaName) =>
  both((mood) => `url(/art/landing/${name}-${mood}.webp)`);

const stars = Array.from({ length: 42 }, (_, i) => {
  const chance = (n: number) => Math.abs(Math.sin((i + 1) * n) * 9973) % 1;
  return {
    x: Math.round(chance(12.9) * 1600),
    y: Math.round(chance(78.2) ** 1.4 * 560),
    size: 1.6 + Math.round(chance(37.7) * 3) * 0.7,
    opacity: 0.35 + Math.round(chance(4.1) * 6) / 10,
  };
});

/** The sky down to --water, and from there the sea. */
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
            <rect
              key={x}
              x={x}
              y={y}
              width={size}
              height={size}
              opacity={opacity}
            />
          ))}
        </svg>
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

/** Gobul in his boat, at the height of --water. */
export function Boat({
  className,
  children,
}: {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div
      data-stage="boat"
      className={cn(
        "absolute top-(--water) w-(--boat) -translate-y-full",
        className,
      )}
      style={{ aspectRatio: stages.boat.size.join(" / ") }}
    >
      <div
        aria-hidden
        className={cn(
          "absolute inset-0 -z-10 bg-size-[100%_100%] transition-opacity delay-500 group-data-live/live:opacity-0",
          themed,
        )}
        style={picture("boat")}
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
            name === "spot" && "mask-b-from-60%",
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
