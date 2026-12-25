import type { Act } from "@/data/characters";

// Who reacts, and how, after an action that takes you to another page. What
// they say is in "flash".
export const flashes = {
  welcome: "gobul:record",
  hello: "gobul:hello",
  tripStarted: "rumbo:record",
  tripSaved: "rumbo:catch",
  tripUpdated: "rumbo:catch",
  tripDeleted: "gavina:take",
  catchDeleted: "gavina:take",
} satisfies Record<string, Act>;
export type Flash = keyof typeof flashes;

export const FLASH_COOKIE = "flash";
