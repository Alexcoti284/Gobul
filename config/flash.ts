import type { Act } from "@/data/characters";

// Who reacts, and how, after an action that takes you to another page. What
// they say is in "flash".
export const flashes = {
  welcome: "gobul:cheer",
  hello: "gobul:hello",
  tripStarted: "remo:row",
  tripSaved: "remo:jump",
  tripUpdated: "remo:nod",
  tripDeleted: "gavina:steal",
  catchDeleted: "gavina:steal",
} satisfies Record<string, Act>;
export type Flash = keyof typeof flashes;

export const FLASH_COOKIE = "flash";
