import type { SpeciesId } from "@/data/catalog";
import { cn } from "@/lib/utils";

import { LiveSpecies } from "./live-species";
import { SpeciesArt } from "./species-art";

type SpeciesSceneProps = {
  id: SpeciesId;
  isCaught: boolean;
  isNew?: boolean; // fills with colour
  className?: string;
};

// A species, big. Once it is caught, it swims.
export function SpeciesScene({
  id,
  isCaught,
  isNew,
  className,
}: SpeciesSceneProps) {
  return (
    <div
      className={cn(
        "flex justify-center rounded-sheet border-2 border-pen p-5",
        isCaught ? "bg-teal-2" : "bg-sea-1",
        className,
      )}
    >
      <div className="relative w-full max-w-88">
        {(!isCaught || isNew) && (
          <SpeciesArt id={id} silhouette className="h-full" />
        )}
        {isCaught && (
          <LiveSpecies
            id={id}
            className={cn(
              "size-full",
              isNew && "absolute inset-0 animate-reveal",
            )}
          />
        )}
      </div>
    </div>
  );
}
