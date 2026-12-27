"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";

import type { Hat, Skin } from "@/data/rewards";

const Wardrobe = createContext<{ hat: Hat; skin: Skin }>({
  hat: "felt",
  skin: "river",
});

/** Who goes with you and what they wear, wherever they appear. */
export const useWardrobe = () => useContext(Wardrobe);

export function WardrobeProvider({
  hat = "felt",
  skin = "river",
  children,
}: {
  hat?: Hat;
  skin?: Skin;
  children: ReactNode;
}) {
  const value = useMemo(() => ({ hat, skin }), [hat, skin]);
  return <Wardrobe value={value}>{children}</Wardrobe>;
}
