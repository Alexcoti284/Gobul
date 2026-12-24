// Who appears in the app and what each one can do. scripts/build-art.ts draws
// their pictures and works out their movements from the 3D models.
export const cast = {
  // The catfish of the logo: your host, and the one who celebrates a catch.
  gobul: [
    "idle",
    "yawn",
    "tidy",
    "hello",
    "jump",
    "cheer",
    "nod",
    "love",
    "lost",
    "sleep",
    "wave",
    "fish",
  ],
  // The gull carries messages: everything that has to do with other people.
  gavina: [
    "idle",
    "call",
    "stretch",
    "hello",
    "jump",
    "cheer",
    "nod",
    "love",
    "lost",
    "sleep",
    "mail",
    "steal",
  ],
  // The octopus knows every rock by touch: trips, spots and gear.
  pop: [
    "idle",
    "hide",
    "curl",
    "hello",
    "jump",
    "cheer",
    "nod",
    "lost",
    "sleep",
    "row",
  ],
  // The crab keeps the key of the chests, and does not trust anyone.
  cranc: [
    "idle",
    "snap",
    "scuttle",
    "key",
    "hello",
    "jump",
    "cheer",
    "nod",
    "lost",
    "sleep",
  ],
  chest: ["ready", "open"],
} as const;

// What each one does once in a while when nobody asks for anything, so that
// standing there does not look like a loop.
export const whims = {
  gobul: ["yawn", "tidy"],
  gavina: ["call", "stretch"],
  pop: ["hide", "curl"],
  cranc: ["snap", "scuttle", "key"],
  chest: [],
} as const;

export type Who = keyof typeof cast;
// "gobul:jump"
export type Act = { [W in Who]: `${W}:${(typeof cast)[W][number]}` }[Who];
