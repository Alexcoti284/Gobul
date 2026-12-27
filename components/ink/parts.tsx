import type { ReactNode, SVGProps } from "react";

import { oval } from "./path";

/** Something that moves on its own, around a point. */
export function Part({
  name,
  at = [128, 128],
  loose,
  gaze,
  hangs,
  isHidden,
  children,
}: {
  name: string;
  at?: readonly [number, number];
  loose?: number; // how late it arrives when the rest moves: 0 to 1
  gaze?: number; // how much it follows the mouse
  hangs?: string; // the part that takes it along, without turning it
  isHidden?: boolean; // in most gestures
  children: ReactNode;
}) {
  return (
    <g
      data-part={name}
      data-at={at.join(" ")}
      data-loose={loose}
      data-gaze={gaze}
      data-hangs={hangs}
      data-hidden={isHidden}
      style={isHidden ? { opacity: 0 } : undefined}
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
      style={name === first ? undefined : { display: "none" }}
    >
      {drawings[name]}
    </g>
  ));
}

/** A line that changes instead of taking turns. All its drawings have the same
 *  curves in other places, and the first one is the usual. */
export function Shape({
  of,
  keys,
  ...props
}: { of: string; keys: Record<string, string> } & SVGProps<SVGPathElement>) {
  const usual = Object.keys(keys)[0];
  return (
    <path
      data-shape={of}
      data-usual={usual}
      data-keys={JSON.stringify(keys)}
      d={keys[usual]}
      {...props}
    />
  );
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

/** A circle or an ellipse. */
export function Oval({
  at: [x, y],
  r,
  ry = r,
  ...props
}: { at: readonly [number, number]; r: number; ry?: number } & Omit<
  SVGProps<SVGPathElement>,
  "r" | "ry"
>) {
  return <path d={oval(x, y, r, ry)} {...props} />;
}
