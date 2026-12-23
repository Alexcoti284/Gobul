import { toast } from "sonner";

import { Mascot, type Gesture } from "./mascot";

// The mascot reacts to what has just been done, standing on the notice.
export function mascotSays(text: string, gesture: Gesture = "nod") {
  toast.success(text, {
    icon: <Mascot gesture={gesture} />,
    // Whatever is underneath can still be pressed.
    className: "pointer-events-none",
  });
}

// The same without words, for small things that already show their result.
export function mascotDoes(gesture: Gesture) {
  toast.custom(() => <Mascot gesture={gesture} className="size-42" />, {
    id: gesture,
    duration: 2200,
    className:
      "pointer-events-none justify-center border-0! bg-transparent! shadow-none!",
  });
}
