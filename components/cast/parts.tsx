import type { ReactNode } from "react";

/** Something that moves on its own, around a point. */
export function Part({
  name,
  at: [x, y] = [128, 128],
  isHidden,
  children,
}: {
  name: string;
  at?: readonly [number, number];
  isHidden?: boolean; // in most gestures
  children: ReactNode;
}) {
  return (
    <g
      data-part={name}
      style={{
        transformOrigin: `${x}px ${y}px`,
        opacity: isHidden ? 0 : undefined,
      }}
    >
      {children}
    </g>
  );
}

/** The drawings that take turns in a place, like the eyes open and shut. The
 *  first one is the usual, unless it is drawn somewhere else. */
export function Looks({
  of,
  usual,
  ...drawings
}: { of: string; usual?: string } & Record<string, ReactNode>) {
  const names = Object.keys(drawings);
  const first = usual ?? names[0];
  return names.map((name) => (
    <g
      key={name}
      data-look={of}
      data-name={name}
      data-usual={first}
      style={{ opacity: name === first ? undefined : 0 }}
    >
      {drawings[name]}
    </g>
  ));
}

/** An arm or a leg: a thick line with its outline. */
export function Limb({
  d,
  colour,
  width,
}: {
  d: string;
  colour: string; // a class: "stroke-coral"
  width: number;
}) {
  return (
    <>
      <path d={d} strokeWidth={width + 14} />
      <path d={d} strokeWidth={width} className={colour} />
    </>
  );
}
