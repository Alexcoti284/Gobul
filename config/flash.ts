import type { Act } from "@/data/characters";

// Who reacts, and how, after an action that takes you to another page. What
// they say is in "flash".
export const flashes = {
  welcome: "gobul:cheer",
  hello: "gobul:hello",
  tripStarted: "pop:row",
  tripSaved: "pop:jump",
  tripUpdated: "pop:nod",
  tripDeleted: "gavina:steal",
  catchDeleted: "gavina:steal",
} satisfies Record<string, Act>;
export type Flash = keyof typeof flashes;

export const FLASH_COOKIE = "flash";
