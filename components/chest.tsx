import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

type ChestProps = {
  isOpen?: boolean;
  isStill?: boolean; // closed, and without asking to be opened
  className?: string;
};

// A chest that hops until someone opens it.
export function Chest({ isOpen, isStill, className }: ChestProps) {
  const isRestless = !isOpen && !isStill;
  return (
    <svg
      viewBox="0 0 200 200"
      aria-hidden
      className={cn(
        "size-32 shrink-0 overflow-visible stroke-deep [&_g]:[transform-box:fill-box]",
        className,
      )}
      fill="none"
      strokeWidth="7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g className={cn("origin-bottom", isRestless && "animate-chest")}>
        <path className="fill-deep" d="M34 104V84H166V104Z" />
        <path className="fill-sun stroke-none" d="M48 104Q100 74 152 104Z" />
        <g
          className={cn(
            "origin-bottom-left transition-transform duration-550 ease-[cubic-bezier(0.34,1.5,0.64,1)]",
            isRestless && "animate-lid",
          )}
          style={
            isOpen
              ? { transform: "translateY(-32px) rotate(-14deg)" }
              : undefined
          }
        >
          <path
            className="fill-coral"
            d="M28 100V84C28 58 48 44 74 44H126C152 44 172 58 172 84V100Z"
          />
          <path className="fill-sun" d="M54 100V48M146 100V48" />
          <path
            className="fill-sun stroke-none"
            d="M45 97V56L60 49V97ZM140 97V49L155 56V97Z"
          />
          <path d="M44 100V54M62 100V46M138 100V46M156 100V54" />
          <path d="M28 100V84C28 58 48 44 74 44H126C152 44 172 58 172 84V100Z" />
        </g>
        <path
          className="fill-coral"
          d="M28 100H172V166Q172 176 162 176H38Q28 176 28 166Z"
        />
        <path
          className="fill-sun stroke-none"
          d="M44 103H62V173H44ZM138 103H156V173H138Z"
        />
        <path d="M44 100V176M62 100V176M138 100V176M156 100V176" />
        <path d="M28 100H172V166Q172 176 162 176H38Q28 176 28 166Z" />
        <path
          className="fill-sun"
          d="M86 92H114V122Q114 128 108 128H92Q86 128 86 122Z"
        />
        <path d="M100 107V114" />
      </g>
    </svg>
  );
}

// The same, small and in one line, like the rest of the icons.
export function ChestIcon(props: ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M3 11V9a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v2M10 11H3v8a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-8h-7M10 10h4v4h-4z" />
    </svg>
  );
}
