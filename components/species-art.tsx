import type { SpeciesId } from "@/data/catalog";
import { cn } from "@/lib/utils";

type SpeciesArtProps = {
  id: SpeciesId;
  silhouette?: boolean;
  className?: string;
};

// Decorative: the name of the species is always written next to it.
export function SpeciesArt({ id, silhouette, className }: SpeciesArtProps) {
  const src = `/species/${id}.png`;
  if (!silhouette) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- half a kilobyte
      <img
        src={src}
        alt=""
        width={50}
        height={30}
        loading="lazy"
        className={cn("h-auto w-full pixelated", className)}
      />
    );
  }
  return (
    <span
      aria-hidden
      className={cn("block aspect-5/3 w-full bg-sea-2 pixelated", className)}
      style={{ mask: `url(${src}) center / contain no-repeat` }}
    />
  );
}
