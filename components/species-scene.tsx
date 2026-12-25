import type { SpeciesId } from "@/data/catalog";
import { cn } from "@/lib/utils";

import { SpeciesArt } from "./species-art";

type SpeciesSceneProps = {
  id: SpeciesId;
  isCaught: boolean;
  isNew?: boolean; // fills with colour
  className?: string;
};

// A species, big and floating.
export function SpeciesScene({
  id,
  isCaught,
  isNew,
  className,
}: SpeciesSceneProps) {
  return (
    <div
      className={cn(
        "grid place-items-center rounded-3xl p-6",
        isCaught ? "bg-teal-2" : "bg-sea-1",
        className,
      )}
    >
      <div className="relative w-full max-w-88 animate-hop">
        {(!isCaught || isNew) && <SpeciesArt id={id} silhouette />}
        {isCaught && (
          <SpeciesArt
            id={id}
            className={isNew ? "absolute inset-0 animate-reveal" : undefined}
          />
        )}
      </div>
    </div>
  );
}
