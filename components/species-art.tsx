import type { SpeciesId } from "@/data/catalog";
import { ART_VERSION } from "@/data/species-art";
import { cn } from "@/lib/utils";

export const artOf = (id: SpeciesId) => `/species/${id}.svg?v=${ART_VERSION}`;

type SpeciesArtProps = {
  id: SpeciesId;
  silhouette?: boolean;
  className?: string;
};

// Decorative: the name of the species is always written next to it.
export function SpeciesArt({ id, silhouette, className }: SpeciesArtProps) {
  const src = artOf(id);
  if (!silhouette) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- a tiny SVG
      <img
        src={src}
        alt=""
        width={200}
        height={120}
        loading="lazy"
        className={cn("h-auto w-full object-contain", className)}
      />
    );
  }
  return (
    <span
      aria-hidden
      className={cn("block aspect-5/3 w-full bg-sea-2", className)}
      style={{ mask: `url("${src}") center / contain no-repeat` }}
    />
  );
}
