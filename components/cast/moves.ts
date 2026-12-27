import type { State } from "@/data/characters";

import type { Move } from "../ink/move";

export type Moves = Record<State, Move> & {
  whims: Move[]; // once in a while, so that waiting does not look like a loop
};
