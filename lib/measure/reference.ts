import type { Point, Quad, Size } from "./geometry";
import { marginOf, measure, viewOf } from "./geometry";

export type ReferenceKind = "marker" | "card";
export type Reference = { kind: ReferenceKind; corners: Quad };

// Millimetres. The card is the ISO/IEC 7810 ID-1 format: bank cards, ID cards…
export const referenceSizes: Record<ReferenceKind, Size> = {
  marker: { width: 100, height: 100 },
  card: { width: 85.6, height: 53.98 },
};

// The marker is number 0 of the ArUco dictionary DICT_4X4_50: these cells (1 is
// white) inside a black border as wide as one cell.
export const markerRows = ["1011", "0101", "0011", "0010"];

// How far a detected corner is from the real one, in pixels.
const cornerNoise: Record<ReferenceKind, number> = { marker: 0.25, card: 0.5 };

// Seen from farther to the side than this, the photo is not "from above".
const maxTilt = (40 * Math.PI) / 180;

export function isTooTilted({ corners }: Reference, photo: Size) {
  return viewOf(corners, photo).tilt > maxTilt;
}

// The length between the two ends of the fish and how far off it may be, both
// in millimetres and in steps of half a centimetre. Null when the reference is
// too small or too far from the fish to say.
export function estimateLength(
  { kind, corners }: Reference,
  [snout, tail]: [Point, Point],
) {
  const size = referenceSizes[kind];
  const length = measure(corners, size, snout, tail);
  const doubt = marginOf(corners, size, snout, tail, cornerNoise[kind]);
  if (!(length >= 10 && doubt <= 0.05 * length)) return null;
  // A fish is not flat: its ends are nearer the camera than the reference, and
  // that makes it look up to about 2 % longer.
  const margin = Math.hypot(doubt, 0.02 * length);
  return {
    length: 5 * Math.round(length / 5),
    margin: 5 * Math.ceil(margin / 5),
  };
}
