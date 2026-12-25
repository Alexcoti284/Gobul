"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { Character } from "@/components/character";
import { Chest } from "@/components/chest";
import { cn } from "@/lib/utils";

import { Boat } from "./boat";

const REACH = 150; // px around the mouse or the finger

/** The line, from the float to the chest. It goes through every data-knot and,
 *  where there is no room beside a text, by the edge of the page. */
function traceLine(root: HTMLElement) {
  const page = root.getBoundingClientRect();
  const isNarrow = page.width < 1024;
  const edge = page.width - 16;
  const boxOf = (element: Element) => {
    const { left, top, bottom, width } = element.getBoundingClientRect();
    return {
      x: left - page.left + width / 2,
      top: top - page.top,
      bottom: bottom - page.top,
    };
  };

  const float = boxOf(root.querySelector("[data-float]")!);
  let [x, y] = [float.x, float.bottom];
  let path = `M${x} ${y}`;
  const down = (to: number) => {
    if (to <= y) return;
    y = to;
    path += `V${y}`;
  };
  const curve = (toX: number, toY: number) => {
    const bend = (toY - y) / 2;
    path += `C${x} ${y + bend} ${toX} ${toY - bend} ${toX} ${toY}`;
    [x, y] = [toX, toY];
  };

  for (const stop of root.querySelectorAll("[data-stop]")) {
    const words = boxOf(stop.querySelector("[data-words]")!);
    const knot = boxOf(stop.querySelector("[data-knot]")!);
    const art = stop.querySelector("[data-art]");
    const bottom = art ? boxOf(art).bottom : knot.bottom;
    const passWords = () => {
      curve(edge, words.top);
      down(words.bottom);
    };
    if (!isNarrow) {
      curve(knot.x, Math.min(words.top, knot.top));
      down(Math.max(words.bottom, bottom));
    } else if (words.top < knot.top) {
      passWords();
      curve(knot.x, knot.top);
    } else {
      curve(knot.x, knot.top);
      down(bottom);
      passWords();
    }
  }
  return path;
}

// The column of water. Everything in it moves on its own, with CSS; from here
// come the line, which depends on where the rest ended up, and what answers to
// the mouse or to a finger.
export function Dive({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [path, setPath] = useState("");

  useEffect(() => {
    const element = root.current!;
    const observer = new ResizeObserver(() => setPath(traceLine(element)));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const element = root.current!;
    const seen = new Set<Element>();
    let finger: { x: number; y: number } | undefined;
    let timer: ReturnType<typeof setInterval> | undefined;

    // What nobody sees keeps still.
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        target.toggleAttribute("data-asleep", !isIntersecting);
        if (isIntersecting) seen.add(target);
        else seen.delete(target);
      }
    });
    for (const scene of element.querySelectorAll("[data-scene]"))
      observer.observe(scene);

    function feel() {
      const things = [...seen].flatMap((scene) =>
        [
          ...scene.querySelectorAll<HTMLElement>(
            "[data-near], [data-shy], [data-beam]",
          ),
        ].map((thing) => ({ thing, box: thing.getBoundingClientRect() })),
      );
      for (const { thing, box } of things) {
        if ("beam" in thing.dataset) {
          thing.toggleAttribute("data-aimed", Boolean(finger));
          if (!finger) continue;
          const lamp = thing.parentElement!;
          const { left, top } = lamp.getBoundingClientRect();
          thing.style.rotate = `${Math.atan2(finger.y - top, finger.x - left)}rad`;
          continue;
        }
        const x = box.left + box.width / 2 - (finger?.x ?? Infinity);
        const y = box.top + box.height / 2 - (finger?.y ?? Infinity);
        const away = Math.hypot(x, y);
        const near = Math.max(0, 1 - away / REACH);
        if ("near" in thing.dataset)
          thing.style.setProperty("--near", near.toFixed(2));
        else {
          const push = near ? (near * REACH) / away : 0;
          thing.style.translate = push ? `${x * push}px ${y * push}px` : "";
        }
      }
    }
    function touch({ clientX, clientY }: PointerEvent) {
      finger = { x: clientX, y: clientY };
      // The fish also move while the mouse is still.
      timer ??= setInterval(feel, 120);
    }
    function leave() {
      finger = undefined;
      clearInterval(timer);
      timer = undefined;
      feel();
    }
    const listener = new AbortController();
    const { signal } = listener;
    element.addEventListener("pointermove", touch, { signal });
    element.addEventListener("pointerdown", touch, { signal });
    element.addEventListener("pointerleave", leave, { signal });
    element.addEventListener("pointercancel", leave, { signal });
    return () => {
      listener.abort();
      observer.disconnect();
      clearInterval(timer);
    };
  }, []);

  return (
    <div ref={root} className={cn("relative isolate", className)}>
      {children}
      <svg
        aria-hidden
        className="pointer-events-none absolute inset-0 z-1 size-full stroke-white"
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
      >
        <path d={path} />
      </svg>
    </div>
  );
}

/** Gobul in his boat, who answers when touched. */
export function Host({
  label,
  className,
}: {
  label: string;
  className?: string;
}) {
  const [touches, setTouches] = useState(0);

  return (
    <button
      type="button"
      aria-label={label}
      data-stage="boat"
      onClick={() => setTouches(touches + 1)}
      className={cn("group/boat cursor-pointer", className)}
    >
      <Boat touches={touches} className="size-full" />
    </button>
  );
}

/** It opens for those who get this far. Its guard says he does not care. */
export function LastChest({ className }: { className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [isOpen, setOpen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setOpen(entry.isIntersecting),
      { threshold: 0.8 },
    );
    observer.observe(root.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={root} data-stage="chest" className={cn("relative", className)}>
      <Chest isOpen={isOpen} className="size-full" />
      <Character
        act={isOpen ? "cranc:record" : "cranc:idle"}
        className="absolute bottom-[11%] -left-12 size-28 lg:-left-32 lg:size-40"
      />
      {/* The lock, where the line ends. */}
      <span
        data-knot
        className="absolute top-[54%] left-1/2 size-1 -translate-x-1/2"
      />
    </div>
  );
}
