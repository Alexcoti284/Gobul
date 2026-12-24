import type { CSSProperties } from "react";

import { cn } from "@/lib/utils";

type LettersProps = {
  children: string;
  delay?: number; // ms until the first one
  step?: number; // ms from one letter to the next
  onScroll?: boolean; // they follow the page instead of the clock
  className?: string;
};

// A short text whose letters land one after another. Screen readers get it
// whole.
export function Letters({
  children: text,
  delay = 0,
  step = 18,
  onScroll,
  className,
}: LettersProps) {
  const words = text.split(" ");
  const before = (word: number) => words.slice(0, word).join("").length;

  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden className={className}>
        {words.map((word, w) => (
          <span key={w}>
            <span className="inline-block whitespace-nowrap">
              {[...word].map((letter, l) => (
                <span
                  key={l}
                  className={cn(
                    "inline-block",
                    onScroll ? "surfacing" : "animate-letter",
                  )}
                  style={
                    onScroll
                      ? ({ "--n": before(w) + l } as CSSProperties)
                      : {
                          animationDelay: `${delay + (before(w) + l) * step}ms`,
                        }
                  }
                >
                  {letter}
                </span>
              ))}
            </span>
            {w < words.length - 1 && " "}
          </span>
        ))}
      </span>
    </>
  );
}
