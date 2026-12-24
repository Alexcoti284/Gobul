import type { CSSProperties } from "react";

import { habitatOf, type SpeciesId } from "@/data/catalog";
import { cn } from "@/lib/utils";

import { SpeciesArt } from "./species-art";

type SpeciesSceneProps = {
  id: SpeciesId;
  isCaught: boolean;
  isNew?: boolean; // fills with colour
  // --scale says how big a pixel is. Whole, or some would be bigger than others.
  className?: string;
};

// A species in the water where it lives. Both have pixels of the same size.
export function SpeciesScene({
  id,
  isCaught,
  isNew,
  className,
}: SpeciesSceneProps) {
  const habitat = habitatOf(id);
  return (
    <div
      className={cn(
        "grid place-items-center overflow-hidden bg-(image:--day) bg-size-[calc(96px*var(--scale))_calc(60px*var(--scale))] bg-center bg-repeat-x [--scale:4] pixelated dark:bg-(image:--night)",
        className,
      )}
      style={
        {
          "--day": `url(/art/habitats/${habitat}-light.png)`,
          "--night": `url(/art/habitats/${habitat}-dark.png)`,
        } as CSSProperties
      }
    >
      <div className="relative w-[calc(50px*var(--scale))] animate-hop">
        {(!isCaught || isNew) && (
          <SpeciesArt id={id} silhouette className="bg-missing" />
        )}
        {isCaught && (
          <SpeciesArt
            id={id}
            className={isNew ? "absolute inset-0 animate-fill" : undefined}
          />
        )}
      </div>
    </div>
  );
}
