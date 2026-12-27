import { speciesIds } from "./catalog";

// What can go under a name, and how many it takes to earn it. What is counted is
// in db/queries/titles.ts, and the names, in messages/*.json. Never rename or
// remove one that is in use.
export const titles = {
  deckhand: 1, // catches
  aboard: 25, // trips
  oldsalt: 20, // species from the sea
  riversoul: 10, // species from fresh water
  fieldguide: 40, // species
  wholebook: speciesIds.length,
  gentlehands: 50, // released
  bigfish: 1, // of a metre or more
  truemeasure: 10, // measured on a photo
  firstlight: 15, // caught at dawn
  nightowl: 15, // caught at night
  steadytide: 12, // weeks in a row
  coast: 10, // spots
  company: 10, // comments
} as const;

export type Title = keyof typeof titles;
export const titleIds = Object.keys(titles) as Title[];
