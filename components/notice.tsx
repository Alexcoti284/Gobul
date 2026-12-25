import { toast } from "sonner";

import type { Act } from "@/data/characters";

import { Character } from "./character";

// Someone of the cast reacts to what has just been done, standing on the
// notice.
export function says(text: string, act: Act = "gobul:catch") {
  toast.success(text, {
    icon: <Character act={act} />,
    // Whatever is underneath can still be pressed.
    className: "pointer-events-none",
  });
}

// The same without words, for small things that already show their result.
export function does(act: Act) {
  toast.custom(() => <Character act={act} className="size-40" />, {
    id: act,
    duration: 2200,
    className:
      "pointer-events-none justify-center border-0! bg-transparent! shadow-none!",
  });
}
