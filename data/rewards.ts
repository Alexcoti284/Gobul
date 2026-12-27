import { isSpeciesId, type SpeciesId } from "./catalog";
import type { Who } from "./characters";

// What a profile can be dressed up with. The names live in messages/*.json.
// Never rename or remove one that is in use.

// Colours that each animal really has. A colour belongs to one of the cast, so
// choosing it is also choosing who goes with you.
export const skins = {
  gobul: ["river", "albino", "mandarin", "melanic"],
  gavina: ["gavina", "hooded", "young"],
  cranc: ["cranc", "bluecrab", "greencrab"],
  candil: ["candil", "abyss", "anglersand"],
  rumbo: ["rumbo", "coralred", "posidonia"],
} as const satisfies Record<Who, readonly string[]>;
export type SkinOf<W extends Who> = (typeof skins)[W][number];
export type Skin = SkinOf<Who>;

export const whoOf = (skin: Skin) =>
  (Object.keys(skins) as Who[]).find((who) =>
    (skins[who] as readonly Skin[]).includes(skin),
  )!;

// The first ones of each are for everybody; the rest are in chests. No two have
// the same name, whatever they are.
const kit = {
  skin: { free: ["river"], chest: Object.values(skins).flat().slice(1) },
  hat: {
    free: ["none", "felt"],
    chest: [
      "rain",
      "beanie",
      "captain",
      "straw",
      "bucket",
      "barretina",
      "buoy",
      "snorkel",
      "crown",
      "cap",
      "headlamp",
      "sailor",
      "pirate",
    ],
  },
  banner: {
    free: ["calm", "stream"],
    chest: [
      "sunset",
      "moonlight",
      "harbour",
      "storm",
      "seabed",
      "depths",
      "reservoir",
      "shoal",
    ],
  },
  frame: {
    free: ["plain"],
    chest: ["rope", "lifebuoy", "porthole", "pearls", "seaweed", "scales"],
  },
  // For who does not want to use a photo.
  avatar: {
    free: [
      "face-gobul",
      "face-gavina",
      "face-cranc",
      "face-candil",
      "face-rumbo",
    ],
    chest: ["lighthouse", "anchor", "helm", "treasure", "sailboat", "lure"],
  },
} as const;

export type Kind = keyof typeof kit;
type OneOf<K extends Kind> = (typeof kit)[K]["free" | "chest"][number];
export type Hat = OneOf<"hat">;
export type Banner = OneOf<"banner">;
export type Frame = OneOf<"frame">;
export type Item = OneOf<Kind>;

export const kinds = Object.keys(kit) as Kind[];
export const itemsOf = <K extends Kind>(kind: K) =>
  [...kit[kind].free, ...kit[kind].chest] as OneOf<K>[];
export const allItems = kinds.flatMap<Item>(itemsOf);
export const prizes = kinds.flatMap<Item>((kind) => [...kit[kind].chest]);

export const isItem = (id: string): id is Item =>
  (allItems as string[]).includes(id);

// The drawing of a species is a picture too, once it is in your bestiary. These
// are for everybody.
export const freeFish: readonly SpeciesId[] = [
  "dicentrarchus-labrax",
  "sparus-aurata",
  "diplodus-sargus",
  "salmo-trutta",
  "cyprinus-carpio",
];

/** What someone can have, besides photos of their own. */
export type Belonging = Item | SpeciesId;

export const kindOf = (item: Belonging): Kind =>
  isSpeciesId(item)
    ? "avatar"
    : kinds.find((kind) => (itemsOf(kind) as Item[]).includes(item))!;

// The first catch brings a chest too, to show how it goes.
export const CATCHES_PER_CHEST = 5;
export const WEEKS_PER_CHEST = 4;
