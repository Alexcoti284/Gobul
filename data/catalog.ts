// Identifiers used across the app. Their visible names live in messages/*.json,
// so nothing here needs translating. Never rename or remove one that is in use.

export const lengthSources = ["manual", "photo"] as const;
export type LengthSource = (typeof lengthSources)[number];

export const gearTypes = ["rod", "reel", "line", "lure", "leader"] as const;
export type GearType = (typeof gearTypes)[number];

export const modalities = [
  "spinning",
  "surfcasting",
  "rockfishing",
  "float",
  "bottom",
  "feeder",
  "carpfishing",
  "fly",
  "jigging",
  "trolling",
  "eging",
  "spearfishing",
  "other",
] as const;
export type Modality = (typeof modalities)[number];

// Common species of the Catalan coast. The identifier is the scientific name,
// checked against GBIF and WoRMS (December 2026).
const seaSpecies = [
  "dicentrarchus-labrax",
  "sparus-aurata",
  "diplodus-sargus",
  "diplodus-vulgaris",
  "diplodus-annularis",
  "diplodus-puntazzo",
  "oblada-melanurus",
  "lithognathus-mormyrus",
  "sarpa-salpa",
  "boops-boops",
  "spondyliosoma-cantharus",
  "dentex-dentex",
  "pagellus-erythrinus",
  "pagrus-pagrus",
  "mullus-surmuletus",
  "mugil-cephalus",
  "serranus-cabrilla",
  "serranus-scriba",
  "epinephelus-marginatus",
  "scorpaena-scrofa",
  "scorpaena-porcus",
  "coris-julis",
  "trachinus-draco",
  "conger-conger",
  "muraena-helena",
  "solea-solea",
  "sphyraena-sphyraena",
  "belone-belone",
  "pomatomus-saltatrix",
  "trachurus-trachurus",
  "scomber-scombrus",
  "scomber-colias",
  "sarda-sarda",
  "euthynnus-alletteratus",
  "seriola-dumerili",
  "lichia-amia",
  "coryphaena-hippurus",
  "balistes-capriscus",
  "argyrosomus-regius",
  "octopus-vulgaris",
  "sepia-officinalis",
  "loligo-vulgaris",
] as const;

// Common freshwater species in Spain.
const freshSpecies = [
  "silurus-glanis",
  "cyprinus-carpio",
  "luciobarbus-graellsii",
  "luciobarbus-comizo",
  "micropterus-salmoides",
  "esox-lucius",
  "sander-lucioperca",
  "perca-fluviatilis",
  "salmo-trutta",
  "oncorhynchus-mykiss",
  "tinca-tinca",
  "alburnus-alburnus",
  "carassius-auratus",
  "scardinius-erythrophthalmus",
  "rutilus-rutilus",
  "squalius-laietanus",
  "ameiurus-melas",
  "lepomis-gibbosus",
  "anguilla-anguilla",
  "parachondrostoma-miegii",
] as const;

export type SpeciesId =
  (typeof seaSpecies)[number] | (typeof freshSpecies)[number];
export type Habitat = "sea" | "fresh";

export const speciesIds: readonly SpeciesId[] = [
  ...seaSpecies,
  ...freshSpecies,
];

export const habitatOf = (id: SpeciesId): Habitat =>
  (freshSpecies as readonly string[]).includes(id) ? "fresh" : "sea";

export const isSpeciesId = (id: string): id is SpeciesId =>
  (speciesIds as readonly string[]).includes(id);

// "sparus-aurata" -> "Sparus aurata"
export const scientificName = (id: SpeciesId) =>
  id[0].toUpperCase() + id.slice(1).replace("-", " ");
