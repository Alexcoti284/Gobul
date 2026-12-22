import { cn } from "@/lib/utils";

import { Marker } from "./marker";

// How the photo to measure a fish should look.
export function MeasureArt({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 210"
      aria-hidden
      className={cn("h-auto w-full rounded-3xl text-ink", className)}
    >
      <path className="fill-sand-2" d="M0 0H320V210H0Z" />
      <path
        className="stroke-sand-3"
        d="M0 52H320M0 105H320M0 158H320"
        fill="none"
        strokeWidth="3"
      />
      <image
        href="/species/dicentrarchus-labrax.svg"
        x="20"
        y="4"
        width="280"
        height="168"
      />
      <g transform="rotate(-4 160 164)">
        <rect className="fill-white" x="124" y="128" width="72" height="72" />
        <Marker transform="translate(131 135) scale(0.58)" />
      </g>
      <path
        d="M40 90.5L278.3 57.9"
        fill="none"
        className="stroke-white"
        strokeWidth="3"
        strokeDasharray="1 8"
        strokeLinecap="round"
      />
      <g className="fill-coral/40 stroke-white" strokeWidth="3">
        <circle cx="40" cy="90.5" r="11" />
        <circle cx="278.3" cy="57.9" r="11" />
      </g>
      <g className="fill-ink">
        <circle cx="40" cy="90.5" r="2.5" />
        <circle cx="278.3" cy="57.9" r="2.5" />
      </g>
    </svg>
  );
}
