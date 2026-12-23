"use client";

import { useEffect, useState } from "react";

import gestures from "@/data/gestures.json";
import { cn } from "@/lib/utils";

export type Gesture = keyof typeof gestures;

const imageOf = (gesture: Gesture) => `/mascot/${gesture}.png`;

function load(gesture: Gesture) {
  const image = new Image();
  image.src = imageOf(gesture);
  return image.decode().catch(() => {});
}

type MascotProps = {
  gesture?: Gesture;
  then?: Gesture; // what follows a gesture that ends
  className?: string; // in multiples of 56 px, the size it is drawn at
};

// The catfish of the logo, always doing something. Give it another "key" to see
// the same gesture again.
export function Mascot({
  gesture = "idle",
  then = "idle",
  className,
}: MascotProps) {
  const [ended, setEnded] = useState<Gesture>();
  const [ready, setReady] = useState<Gesture>();
  const current = ended === gesture ? then : gesture;
  const { frames, ms, loop } = gestures[current];

  // Waits for the pictures, or a slow connection would miss the beginning.
  useEffect(() => {
    let isHere = true;
    void load(gesture).then(() => isHere && setReady(gesture));
    if (!gestures[gesture].loop) void load(then);
    return () => {
      isHere = false;
    };
  }, [gesture, then]);

  return (
    <span aria-hidden className={cn("block size-28 shrink-0", className)}>
      <span
        key={current}
        onAnimationEnd={() => setEnded(gesture)}
        className="block size-full bg-no-repeat pixelated"
        style={{
          backgroundImage: `url(${imageOf(current)})`,
          backgroundSize: `${frames * 100}% 100%`,
          animation: `strip ${frames * ms}ms steps(${frames}, jump-none) ${loop ? "infinite" : "both"}`,
          animationPlayState: ready === gesture ? "running" : "paused",
        }}
      />
    </span>
  );
}
