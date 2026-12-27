import type { ReactNode } from "react";

import type { Who } from "@/data/characters";
import type { Hat, Skin } from "@/data/rewards";

import { Candil } from "./candil";
import { Cranc } from "./cranc";
import { Gavina } from "./gavina";
import { Gobul } from "./gobul";
import { Rumbo } from "./rumbo";

type Outfit = { hat?: Hat; skin?: Skin };

const cast = {
  gobul: Gobul,
  gavina: Gavina,
  cranc: Cranc,
  candil: Candil,
  rumbo: Rumbo,
} as Record<Who, (outfit: Outfit) => ReactNode>;

/** Anyone of the cast. The colour has to be one of theirs. */
export function Body({ who, ...outfit }: Outfit & { who: Who }) {
  const Drawing = cast[who];
  return <Drawing {...outfit} />;
}
