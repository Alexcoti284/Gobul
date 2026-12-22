import { cn } from "@/lib/utils";

const pins = [
  { x: 40, y: 38, width: 32 },
  { x: 232, y: 84, width: 32 },
  { x: 130, y: 62, width: 54 },
];

// A piece of coast with private spots.
export function MapArt({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 210"
      aria-hidden
      fill="none"
      strokeLinecap="round"
      className={cn("h-auto w-full rounded-3xl", className)}
    >
      <path className="fill-sea-2" d="M0 0H320V210H0Z" />
      <g className="stroke-sea-1" strokeWidth="4">
        <path d="M0 190C46 176 74 202 122 192S196 150 236 162S288 152 320 126" />
        <path d="M110 214C150 208 178 184 214 192S284 190 320 164" />
      </g>
      <path
        className="fill-paper stroke-sand-3"
        strokeWidth="4"
        d="M-6 160C30 146 62 170 106 158C150 146 158 118 200 124C246 130 262 104 326 84V-6H-6Z"
      />
      <path
        className="stroke-sea-2"
        strokeWidth="12"
        d="M96 -6C90 24 130 34 122 66C116 92 72 98 78 132C80 146 84 152 84 162"
      />
      <g className="fill-turquoise-2">
        <circle cx="186" cy="34" r="16" />
        <circle cx="208" cy="44" r="12" />
        <circle cx="284" cy="26" r="18" />
        <circle cx="26" cy="112" r="14" />
        <circle cx="44" cy="124" r="9" />
      </g>
      {pins.map(({ x, y, width }) => (
        <image
          key={x}
          href="/icons/pin-private.svg"
          x={x}
          y={y}
          width={width}
          height={(width * 44) / 36}
        />
      ))}
    </svg>
  );
}
