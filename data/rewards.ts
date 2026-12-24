// What the mascot can wear. The names live in messages/*.json and the pictures
// come from scripts/build-art.ts. Never rename or remove one that is in use.
// The first of each list is what everybody starts with; the rest are in chests.
export const hats = [
  "felt",
  "rain",
  "beanie",
  "captain",
  "straw",
  "bucket",
  "barretina",
  "buoy",
  "snorkel",
  "crown",
] as const;
export type Hat = (typeof hats)[number];

// Colours that catfish really have, though the last three are rare.
export const skins = ["river", "albino", "mandarin", "melanic"] as const;
export type Skin = (typeof skins)[number];

export type Item = Hat | Skin;
export const isHat = (item: Item): item is Hat =>
  (hats as readonly string[]).includes(item);

export const prizes: readonly Item[] = [...hats.slice(1), ...skins.slice(1)];

// The first catch brings a chest too, to show how it goes.
export const CATCHES_PER_CHEST = 5;
export const WEEKS_PER_CHEST = 4;
