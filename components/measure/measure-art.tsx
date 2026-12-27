import { cn } from "@/lib/utils";

import { artOf } from "../species-art";
import { Marker } from "./marker";

// How the photo to measure a fish should look.
export function MeasureArt({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 210"
      aria-hidden
      className={cn("h-auto w-full rounded-3xl text-deep", className)}
    >
      <path className="fill-line" d="M0 0H320V210H0Z" />
      <path
        className="stroke-edge"
        d="M0 52H320M0 105H320M0 158H320"
        fill="none"
        strokeWidth="3"
      />
      <image
        href={artOf("dicentrarchus-labrax")}
        x="20"
        y="4"
        width="280"
        height="168"
      />
      <g transform="rotate(-4 160 164)">
        <rect
          className="fill-white"
          stroke="currentColor"
          strokeWidth="4"
          x="124"
          y="128"
          width="72"
          height="72"
          rx="3"
        />
        <Marker transform="translate(131 135) scale(0.58)" />
      </g>
      <path
        d="M36 107L282 62"
        fill="none"
        className="stroke-white"
        strokeWidth="3"
        strokeDasharray="1 8"
        strokeLinecap="round"
      />
      <g className="fill-coral/40 stroke-white" strokeWidth="3">
        <circle cx="36" cy="107" r="11" />
        <circle cx="282" cy="62" r="11" />
      </g>
      <g className="fill-deep">
        <circle cx="36" cy="107" r="2.5" />
        <circle cx="282" cy="62" r="2.5" />
      </g>
    </svg>
  );
}
