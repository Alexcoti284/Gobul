"use client";

import {
  createContext,
  use,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

import type { Live } from "@/lib/landing/live";
import { cn } from "@/lib/utils";

type Connection = { saveData?: boolean; effectiveType?: string };

/** The 3D is a gift: it needs a decent device, connection and permission. */
function isWelcome() {
  const { connection, deviceMemory = 8 } = navigator as Navigator & {
    connection?: Connection;
    deviceMemory?: number;
  };
  return (
    !matchMedia("(prefers-reduced-motion: reduce)").matches &&
    !connection?.saveData &&
    !/2g|3g/.test(connection?.effectiveType ?? "") &&
    deviceMemory >= 3
  );
}

const LiveContext = createContext<Live | undefined>(undefined);

type LiveSceneProps = {
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
};

// The column of air and water. It arrives complete, with still pictures, and
// comes alive once the page has nothing better to do.
export function LiveScene({ className, style, children }: LiveSceneProps) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState<Live>();
  const [shown, setShown] = useState<"some" | "all">();

  useEffect(() => {
    if (!isWelcome()) return;
    let isGone = false;
    let running: Live | undefined;
    const leave = () => {
      running?.stop();
      setLive(undefined);
      setShown(undefined);
    };

    async function start() {
      const { run } = await import("@/lib/landing/live");
      if (isGone) return;
      running = await run(root.current!, canvas.current!, {
        onShow: (all) => setShown(all ? "all" : "some"),
        onFail: leave,
      });
      if (isGone) running.stop();
      else setLive(running);
    }
    // Without WebGL, the pictures are enough.
    const begin = () => void start().catch(leave);

    // Safari has no idle callback.
    const wait =
      "requestIdleCallback" in window
        ? requestIdleCallback(begin, { timeout: 2500 })
        : setTimeout(begin, 400);
    return () => {
      isGone = true;
      if ("cancelIdleCallback" in window) cancelIdleCallback(wait as number);
      else clearTimeout(wait);
      running?.stop();
    };
  }, []);

  return (
    <LiveContext value={live}>
      <div
        ref={root}
        data-live={shown}
        className={cn("group/live relative isolate", className)}
        style={style}
      >
        <canvas
          ref={canvas}
          aria-hidden
          className="pointer-events-none absolute top-0 left-0 -z-10 h-[calc(100lvh+10rem)] w-full opacity-0 transition-opacity duration-500 group-data-live/live:opacity-100"
        />
        {children}
      </div>
    </LiveContext>
  );
}

/** Covers Gobul, who only answers when he is alive. */
export function GreetButton({
  label,
  className,
}: {
  label: string;
  className?: string;
}) {
  const live = use(LiveContext);
  if (!live) return null;
  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => live.greet()}
      className={cn("cursor-pointer rounded-full", className)}
    />
  );
}
