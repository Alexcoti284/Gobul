// What the page and its 3D scene agree on. The page is a column of air, water
// and ground; the scene goes on top and fades into it.
export type Mood = "light" | "dark";

/** From top to bottom. White text needs a sea at least as dark as the first. */
export const columns: Record<
  Mood,
  { sky: string[]; sea: string[]; soil: string[] }
> = {
  light: {
    sky: ["#a9d0da", "#e9f0ea"],
    sea: ["#2f7f8a", "#23697a", "#184c61", "#12303f"],
    soil: ["#cdb690", "#b2936f", "#8d6c57", "#6b5050", "#524046", "#42343d"],
  },
  dark: {
    sky: ["#0b1826", "#2a4a5f"],
    sea: ["#1b5263", "#154253", "#0f2f40", "#0a1c29"],
    soil: ["#5b6770", "#4c5862", "#3c4753", "#2f3945", "#262e3a", "#1f2631"],
  },
};
/** Where each colour of the sea is, from 0 to 1. */
export const seaStops = [0, 0.3, 0.65, 1];
/** Where each layer of the ground ends, in units. The last one never does. */
export const layers = [0.2, 0.52, 0.9, 1.3, 1.75];

/** How far the eye is from the glass, in units, and how high over the water it
 *  starts. The pictures were drawn from there. */
export const EYE = 10.7;
export const LOW = 0.62;
/** The second of the pictures, from which the live scene goes on. */
export const START = 1.1;

/** The boxes that the page leaves for each thing, in units of the scene, and
 *  the point of the box where its zero is. */
export const stages = {
  cape: { size: [3.7, 2.5], zero: [0.5, 1] },
  boat: { size: [4.9, 3.3], zero: [0.45, 1] },
  lure: { size: [5, 3.2], zero: [0.2, 0] },
  worm: { size: [5, 3.6], zero: [0.8, 0] },
  board: { size: [5, 3.8], zero: [0.5, 0] },
  spot: { size: [7.2, 5.4], zero: [0.68, 0.74] },
  chest: { size: [5, 2.9], zero: [0.5, 1] },
} as const;
export type StageName = keyof typeof stages;

/** The same for the pictures that go from side to side. */
export const panoramas = {
  sea: { size: [15.6, 4.4], zero: [0.5, 0.82] },
  seabed: { size: [15.6, 6.4], zero: [0.5, 0.7] },
} as const;
export type PanoramaName = keyof typeof panoramas;

/** On a sky of 1600 by 900 that covers all the air from its top. */
export const stars = Array.from({ length: 46 }, (_, i) => {
  const chance = (n: number) => Math.abs(Math.sin((i + 1) * n) * 9973) % 1;
  return {
    x: Math.round(chance(12.9) * 1600),
    y: Math.round(chance(78.2) ** 1.4 * 560),
    size: 1.6 + Math.round(chance(37.7) * 3) * 0.7,
    opacity: 0.35 + Math.round(chance(4.1) * 6) / 10,
  };
});
