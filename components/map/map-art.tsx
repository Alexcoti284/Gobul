import { cn } from "@/lib/utils";

const pins = [
  { x: 40, y: 38, width: 32 },
  { x: 232, y: 84, width: 32 },
  { x: 130, y: 62, width: 54 },
];

const pines = [
  [180, 44],
  [202, 52],
  [286, 38],
  [24, 124],
];

// A piece of coast with private spots.
export function MapArt({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 210"
      aria-hidden
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-auto w-full rounded-3xl", className)}
    >
      <path className="fill-water-1" d="M0 0H320V210H0Z" />
      <g className="stroke-water-2" strokeWidth="5">
        <path d="M0 190C46 176 74 202 122 192S196 150 236 162S288 152 320 126" />
        <path d="M110 214C150 208 178 184 214 192S284 190 320 164" />
      </g>
      <path
        className="fill-paper stroke-pen"
        strokeWidth="5"
        d="M-6 160C30 146 62 170 106 158C150 146 158 118 200 124C246 130 262 104 326 84V-6H-6Z"
      />
      <path
        className="stroke-pen"
        strokeWidth="18"
        d="M96 -6C90 24 130 34 122 66C116 92 72 98 78 132C80 142 82 146 83 150"
      />
      <path
        className="stroke-water-1"
        strokeWidth="9"
        d="M96 -6C90 24 130 34 122 66C116 92 72 98 78 132C80 146 84 152 85 172"
      />
      <g className="fill-teal stroke-pen" strokeWidth="4.5">
        {pines.map(([x, y]) => (
          <path key={x} d={`M${x} ${y}V${y + 9}M${x} ${y - 24}l11 25h-22Z`} />
        ))}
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
