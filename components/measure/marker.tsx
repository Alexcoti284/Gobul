import { markerRows } from "@/lib/measure/reference";

const cell = 100 / 6;

// The black square of the marker, 100 units wide, in the current text colour.
// It needs white paper around.
export function Marker({ transform }: { transform?: string }) {
  const holes = markerRows.flatMap((row, y) =>
    [...row].map((bit, x) =>
      bit === "1"
        ? `M${(x + 1) * cell} ${(y + 1) * cell}h${cell}v${cell}h${-cell}Z`
        : "",
    ),
  );
  return (
    <path
      d={`M0 0H100V100H0Z${holes.join("")}`}
      fill="currentColor"
      fillRule="evenodd"
      shapeRendering="crispEdges"
      transform={transform}
    />
  );
}
