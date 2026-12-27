import type { SpeciesId } from "@/data/catalog";
import { cn } from "@/lib/utils";

import { Character } from "./character";
import { SpeciesArt } from "./species-art";

// How much of the width each one takes, by how many there are.
const widths = ["w-3/5", "w-[45%]", "w-[37%]", "w-[37%]", "w-[30%]", "w-[30%]"];

// What goes in the place of a photo: what was caught, all together, or whoever
// was left looking for something.
export function Shoal({ species }: { species: SpeciesId[] }) {
  const some = species.slice(0, widths.length);
  return (
    <span
      className={cn(
        "flex aspect-video flex-wrap content-center items-center justify-center gap-x-[3%] lg:aspect-2/1",
        some.length > 0 ? "bg-teal-2" : "bg-sea-1",
      )}
    >
      {some.map((id, i) => (
        <SpeciesArt key={i} id={id} className={widths[some.length - 1]} />
      ))}
      {some.length === 0 && (
        <Character act="candil:empty" className="h-3/5 w-auto" />
      )}
    </span>
  );
}
