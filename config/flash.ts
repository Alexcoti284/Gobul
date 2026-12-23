import type { Gesture } from "@/components/mascot";

// What the mascot does and says (the texts are in "flash") after an action that
// takes you to another page.
export const flashes = {
  welcome: "cheer",
  hello: "hello",
  bye: "wave",
  tripStarted: "cast",
  tripSaved: "jump",
  tripUpdated: "nod",
  tripDeleted: "wave",
  catchDeleted: "wave",
  accountDeleted: "wave",
} satisfies Record<string, Gesture>;
export type Flash = keyof typeof flashes;

export const FLASH_COOKIE = "flash";
