import { PixelIcon } from "./pixel-icon";

// left (%), scale and delay (s) of each bubble
const bubbles = [
  [6, 3, 0.1],
  [14, 5, 0.7],
  [23, 2, 0.3],
  [31, 4, 1.1],
  [44, 3, 0.5],
  [57, 4, 0.2],
  [66, 2, 0.9],
  [75, 6, 0.4],
  [84, 3, 1.2],
  [93, 4, 0.6],
];

// Rise once behind a celebration.
export function Bubbles() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden motion-reduce:hidden"
    >
      {bubbles.map(([left, scale, delay]) => (
        <PixelIcon
          key={left}
          name="bubble"
          scale={scale}
          className="absolute -bottom-12 animate-rise"
          style={{ left: `${left}%`, animationDelay: `${delay}s` }}
        />
      ))}
    </div>
  );
}
