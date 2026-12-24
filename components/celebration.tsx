import type { CSSProperties } from "react";

import { cn } from "@/lib/utils";

// angle (turns), distance (rem), colour, size (px) and delay (ms) of each chip
const shards = Array.from({ length: 26 }, (_, i) => ({
  angle: i / 26 + (i % 3) * 0.02,
  distance: 11 + ((i * 7) % 9),
  colour: ["bg-sun", "bg-coral", "bg-teal", "bg-sea-2", "bg-white"][i % 5],
  size: 10 + ((i * 5) % 4) * 4,
  delay: (i % 6) * 35,
}));

type CelebrationProps = {
  // The tone of the rays, as a text colour.
  className?: string;
  rays?: boolean;
};

// Rays that turn slowly and chips that burst once, behind whoever celebrates.
// The parent has to be "relative isolate".
export function Celebration({ className, rays = true }: CelebrationProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "pointer-events-none absolute top-1/2 left-1/2 -z-10 size-0 text-sun/45",
        className,
      )}
    >
      {rays && (
        <span className="absolute -top-[22rem] -left-[22rem] block size-[44rem] animate-pop">
          <span
            className="block size-full animate-turn"
            style={{
              background:
                "repeating-conic-gradient(currentColor 0 9deg, transparent 9deg 24deg)",
              mask: "radial-gradient(closest-side, #000 25%, transparent)",
            }}
          />
        </span>
      )}
      <span className="motion-reduce:hidden">
        {shards.map(({ angle, distance, colour, size, delay }, i) => (
          <span
            key={i}
            className={cn("absolute block animate-shard", colour)}
            style={
              {
                width: size,
                height: size,
                clipPath:
                  i % 2
                    ? "polygon(50% 0, 100% 100%, 0 78%)"
                    : "polygon(0 12%, 82% 0, 100% 74%, 26% 100%)",
                animationDelay: `${delay}ms`,
                "--x": `${(Math.cos(angle * 2 * Math.PI) * distance).toFixed(2)}rem`,
                "--y": `${(Math.sin(angle * 2 * Math.PI) * distance * 0.8 - 4).toFixed(2)}rem`,
              } as CSSProperties
            }
          />
        ))}
      </span>
    </span>
  );
}
