"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";

import { hats, skins, type Hat, type Skin } from "@/data/rewards";

const Wardrobe = createContext<{ hat: Hat; skin: Skin }>({
  hat: hats[0],
  skin: skins[0],
});

/** What your own Gobul wears, wherever it appears. */
export const useWardrobe = () => useContext(Wardrobe);

export function WardrobeProvider({
  hat = hats[0],
  skin = skins[0],
  children,
}: {
  hat?: Hat;
  skin?: Skin;
  children: ReactNode;
}) {
  const value = useMemo(() => ({ hat, skin }), [hat, skin]);
  return <Wardrobe value={value}>{children}</Wardrobe>;
}
