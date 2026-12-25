import type { ComponentProps } from "react";

import { isHat, type Item } from "@/data/rewards";
import { cn } from "@/lib/utils";

import { Gobul } from "./cast/gobul";
import { hats } from "./cast/hats";

/** A prize on its own: a hat, or Gobul in that colour with nothing on. */
export function ItemArt({
  item,
  className,
  ...props
}: ComponentProps<"svg"> & { item: Item }) {
  return (
    <svg
      viewBox={isHat(item) ? "30 -28 196 160" : "-4 62 264 188"}
      aria-hidden
      className={cn("text-deep", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="8"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {isHat(item) ? hats[item] : <Gobul skin={item} />}
    </svg>
  );
}
