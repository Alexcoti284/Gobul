import { KIT_VERSION } from "@/data/kit-art";
import type { Item } from "@/data/rewards";

/** The drawing of a banner, a frame or a picture. */
export const kitArt = (kind: "banner" | "frame" | "avatar", id: Item) =>
  `/kit/${kind}-${id}.svg?v=${KIT_VERSION}`;
