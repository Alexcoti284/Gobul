import { toast } from "sonner";

import { Mascot, type Gesture } from "./mascot";

// The mascot reacts to what has just been done, standing on the notice.
export function mascotSays(text: string, gesture: Gesture = "nod") {
  toast.success(text, { icon: <Mascot gesture={gesture} /> });
}

// The same without words, for small things that already show their result.
export function mascotDoes(gesture: Gesture) {
  toast.custom(() => <Mascot gesture={gesture} className="mx-auto size-42" />, {
    id: gesture,
    duration: 2200,
  });
}
