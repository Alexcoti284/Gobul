import { Character } from "@/components/character";
import { cn } from "@/lib/utils";

type BoatProps = {
  touches?: number; // each one makes him take his hat off
  className?: string;
};

const swings = "[transform-box:fill-box]"; // around itself, not the drawing

// Gobul fishing in his boat. The end of the drawing goes under the water.
export function Boat({ touches = 0, className }: BoatProps) {
  return (
    <svg
      viewBox="0 0 520 360"
      preserveAspectRatio="xMidYMax"
      aria-hidden
      className={cn("overflow-visible stroke-deep", className)}
      fill="none"
      strokeWidth="8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g className={cn(swings, "origin-bottom animate-heave")}>
        <g className={cn(swings, "origin-bottom animate-roll")}>
          <g className={cn(swings, "origin-bottom-left animate-tug")}>
            <path d="M318 262 472 52" className="stroke-coral-edge" />
            <path d="M472 52V326" className="stroke-ink" strokeWidth="3" />
          </g>
          <path d="M70 236V150H96" className="stroke-coral-edge" />
          <g
            className={cn(
              swings,
              "origin-top group-hover/boat:animate-lantern",
            )}
          >
            <path
              className="fill-white dark:fill-sun"
              d="M82 174H112L108 214H86Z"
              strokeWidth="6"
            />
            <path d="M97 152V166M84 174H110" strokeWidth="6" />
          </g>
          <Character
            take={touches}
            act={touches ? "gobul:record" : "gobul:idle"}
            x={106}
            y={62}
            width={210}
            height={210}
            className="size-[210px]"
          />
          <path
            className="fill-coral"
            d="M44 240H404C398 296 362 352 318 352H136C86 352 52 300 44 240Z"
          />
          <path
            className="fill-white"
            d="M44 240H404C403 252 400 262 396 272H52C48 262 45 252 44 240Z"
          />
          <g fill="#79bbe3">
            <ellipse cx="124" cy="244" rx="15" ry="24" />
            <ellipse cx="318" cy="244" rx="15" ry="24" />
          </g>
        </g>
      </g>
      <g data-float className={cn(swings, "animate-dip")}>
        <path className="fill-white" d="M458 334A14 14 0 0 0 486 334Z" />
        <path className="fill-coral" d="M458 334A14 14 0 0 1 486 334Z" />
      </g>
    </svg>
  );
}
