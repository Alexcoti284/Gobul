import { cn } from "@/lib/utils";

const drawing = {
  viewBox: "0 0 200 200",
  fill: "none",
  strokeWidth: 7,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

// Its lamp is lit while a streak lasts. The rays are a drawing apart, so that
// their twinkle does not paint the rest again.
export function Lighthouse({
  isLit,
  className,
}: {
  isLit: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn("relative block size-28 shrink-0", className)}
    >
      {isLit && (
        <svg
          {...drawing}
          className="absolute inset-0 size-full animate-shimmer overflow-visible stroke-sun"
        >
          <path d="M58 56H30M62 32 38 18M142 56H170M138 32 162 18" />
        </svg>
      )}
      <svg {...drawing} className="relative size-full overflow-visible drawn">
        <path className="fill-white" d="M76 78H124L138 178H62Z" />
        <path
          className="fill-coral"
          d="M72.600 102H127.400L131.300 130H68.700ZM64.800 158H135.200L138 178H62Z"
        />
        <path
          className={isLit ? "fill-sun" : "fill-sea-2"}
          d="M82 42H118V72H82Z"
        />
        <path className="fill-coral" d="M76 42Q100 8 124 42Z" />
        <path className="fill-white" d="M70 72H130V80H70Z" />
        <path d="M44 180H156" />
      </svg>
    </span>
  );
}
