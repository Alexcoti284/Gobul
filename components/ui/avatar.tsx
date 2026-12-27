import { isSpeciesId } from "@/data/catalog";
import { isItem, type Frame } from "@/data/rewards";
import { cn } from "@/lib/utils";

import { kitArt } from "../kit-art";
import { artOf } from "../species-art";

/** What is needed to draw someone. */
export type Face = { name: string; avatar: string | null; frame: Frame };

function pictureOf(avatar: string) {
  if (isSpeciesId(avatar)) return artOf(avatar);
  if (isItem(avatar)) return kitArt("avatar", avatar);
  // One that has not been sent yet comes from the browser itself.
  return avatar.startsWith("blob:")
    ? avatar
    : `/api/photos/${avatar}?size=small`;
}

type UserAvatarProps = { user: Face; className?: string };

// Decorative: the name is always written next to it.
export function UserAvatar({
  user: { name, avatar, frame },
  className,
}: UserAvatarProps) {
  return (
    <span
      aria-hidden
      className={cn("relative block size-11 shrink-0 text-lg", className)}
    >
      <span
        // The fish were drawn for a light background.
        data-theme={avatar ? "light" : undefined}
        className="flex size-full items-center justify-center overflow-hidden rounded-full border-2 border-deep bg-teal-2 font-display font-semibold text-sea-dark"
      >
        {avatar ? (
          // eslint-disable-next-line @next/next/no-img-element -- already small
          <img
            src={pictureOf(avatar)}
            alt=""
            className={
              isSpeciesId(avatar)
                ? "w-[112%] max-w-none shrink-0"
                : "size-full object-cover"
            }
          />
        ) : (
          name.charAt(0).toUpperCase()
        )}
      </span>
      {frame !== "plain" && (
        // eslint-disable-next-line @next/next/no-img-element -- a tiny SVG
        <img
          src={kitArt("frame", frame)}
          alt=""
          className="absolute -inset-[13%] size-[126%] max-w-none"
        />
      )}
    </span>
  );
}
