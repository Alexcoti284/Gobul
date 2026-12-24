// What the page and its 3D scene agree on. The page is a column of air and
// water; the scene goes on top and fades into it.
export type Mood = "light" | "dark";

/** From top to bottom. White text needs a sea at least as dark as the first. */
export const columns: Record<Mood, { sky: string[]; sea: string[] }> = {
  light: {
    sky: ["#a9d0da", "#e9f0ea"],
    sea: ["#2f7f8a", "#23697a", "#184c61", "#12303f"],
  },
  dark: {
    sky: ["#0b1826", "#2a4a5f"],
    sea: ["#1b5263", "#154253", "#0f2f40", "#0a1c29"],
  },
};
/** Where each colour of the sea is, from 0 to 1. */
export const seaStops = [0, 0.3, 0.65, 1];

/** The boxes that the page leaves for each thing, in units of the scene, and
 *  the point of the box where its zero is. */
export const stages = {
  boat: { size: [4.9, 3.3], zero: [0.45, 1] },
  lure: { size: [5, 3], zero: [0.2, 0] },
  worm: { size: [5, 3.6], zero: [0.8, 0] },
  board: { size: [5, 3.8], zero: [0.5, 0] },
  spot: { size: [7.2, 5.4], zero: [0.68, 0.74] },
  chest: { size: [5, 2.9], zero: [0.5, 1] },
} as const;
export type StageName = keyof typeof stages;

/** The same for the pictures that go from side to side. */
export const panoramas = {
  sea: { size: [15.6, 4.4], zero: [0.5, 0.82] },
  seabed: { size: [15.6, 5.2], zero: [0.5, 0.8] },
} as const;
export type PanoramaName = keyof typeof panoramas;
