import {
  kindOf,
  whoOf,
  type Frame,
  type Hat,
  type Item,
  type Skin,
} from "@/data/rewards";
import { cn } from "@/lib/utils";

import { Body } from "./cast/body";
import { hats } from "./cast/hats";
import { kitArt } from "./kit-art";
import { UserAvatar } from "./ui/avatar";

/** A prize on its own, in the middle of the space it is given. */
export function ItemArt({
  item,
  className,
}: {
  item: Item;
  className?: string;
}) {
  const kind = kindOf(item);
  if (kind === "banner") {
    return (
      <span className={cn("flex items-center", className)}>
        <span
          aria-hidden
          className="aspect-5/3 w-full rounded-ink border-2 border-deep bg-cover bg-center"
          style={{ backgroundImage: `url("${kitArt("banner", item)}")` }}
        />
      </span>
    );
  }
  if (kind === "frame" || kind === "avatar") {
    const face =
      kind === "frame"
        ? { avatar: "face-gobul", frame: item as Frame }
        : { avatar: item, frame: "plain" as const };
    return (
      <span className={cn("flex items-center justify-center", className)}>
        <UserAvatar
          user={{ name: "", ...face }}
          className="aspect-square h-auto w-3/5"
        />
      </span>
    );
  }
  const who = kind === "skin" ? whoOf(item as Skin) : undefined;
  return (
    <svg
      // A hat, Gobul without his or anyone else, who take up more.
      viewBox={
        !who
          ? "30 -28 196 160"
          : who === "gobul"
            ? "-4 62 264 188"
            : "0 -8 256 256"
      }
      aria-hidden
      className={cn("text-deep", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {who ? <Body who={who} skin={item as Skin} /> : hats[item as Hat]}
    </svg>
  );
}
