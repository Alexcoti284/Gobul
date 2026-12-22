// left (%), size (px) and delay (s) of each bubble
const bubbles = [
  [6, 14, 0.1],
  [14, 26, 0.7],
  [23, 10, 0.3],
  [31, 18, 1.1],
  [44, 12, 0.5],
  [57, 22, 0.2],
  [66, 10, 0.9],
  [75, 28, 0.4],
  [84, 14, 1.2],
  [93, 20, 0.6],
];

// Rise once behind a celebration.
export function Bubbles() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden motion-reduce:hidden"
    >
      {bubbles.map(([left, size, delay]) => (
        <span
          key={left}
          className="absolute -bottom-8 animate-rise rounded-full border-3 border-turquoise-2"
          style={{
            left: `${left}%`,
            width: size,
            height: size,
            animationDelay: `${delay}s`,
          }}
        />
      ))}
    </div>
  );
}
