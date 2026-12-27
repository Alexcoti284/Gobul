import type { CSSProperties } from "react";

import { cn } from "@/lib/utils";

// angle (turns), distance (rem), colour, size (px) and delay (ms) of each one
const bubbles = Array.from({ length: 26 }, (_, i) => ({
  angle: i / 26 + (i % 3) * 0.02,
  distance: 11 + ((i * 7) % 9),
  colour: ["bg-sun", "bg-coral", "bg-teal", "bg-sea-2"][i % 4],
  size: 10 + ((i * 5) % 4) * 4,
  delay: (i % 6) * 35,
}));

// Rays that turn slowly and bubbles that burst once, behind whoever celebrates.
// The parent has to be "relative isolate", and what comes after it, "relative".
export function Celebration() {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute top-1/2 left-1/2 -z-10 size-0 text-sun-1"
    >
      <span className="absolute -top-88 -left-88 block size-176 animate-pop">
        <span
          className="block size-full animate-turn"
          style={{
            background:
              "repeating-conic-gradient(currentColor 0 9deg, transparent 9deg 24deg)",
            mask: "radial-gradient(closest-side, #000 25%, transparent)",
          }}
        />
      </span>
      <span className="motion-reduce:hidden">
        {bubbles.map(({ angle, distance, colour, size, delay }, i) => (
          <span
            key={i}
            className={cn(
              "absolute block animate-burst rounded-full border-2 border-deep",
              colour,
            )}
            style={
              {
                width: size,
                height: size,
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
