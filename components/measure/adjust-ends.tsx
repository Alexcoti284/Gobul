"use client";

import { useTranslations } from "next-intl";
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

import type { Point } from "@/lib/measure/geometry";
import type { Reference } from "@/lib/measure/reference";
import { cn } from "@/lib/utils";

type AdjustEndsProps = {
  photo: HTMLCanvasElement;
  url: string;
  reference: Reference;
  ends: [Point, Point];
  onChange: (ends: [Point, Point]) => void;
};

const arrows: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

const magnifierSide = 128; // CSS pixels
const zoom = 3;

// The photo with the outline of the reference and two points that can be
// dragged, or moved with the arrow keys, to the ends of the fish.
export function AdjustEnds({
  photo,
  url,
  reference,
  ends,
  onChange,
}: AdjustEndsProps) {
  const t = useTranslations("measure");
  const box = useRef<HTMLDivElement>(null);
  const grab = useRef({ x: 0, y: 0, from: ends[0] });
  const [active, setActive] = useState<0 | 1>();
  const { width, height } = photo;

  function move(i: 0 | 1, x: number, y: number) {
    const next: [Point, Point] = [...ends];
    next[i] = {
      x: Math.min(width, Math.max(0, x)),
      y: Math.min(height, Math.max(0, y)),
    };
    onChange(next);
  }

  // The point keeps its distance to the finger, so it can be held from its
  // edge without hiding what is under it.
  function onPointerMove(event: PointerEvent, i: 0 | 1) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const scale = width / box.current!.clientWidth;
    const { x, y, from } = grab.current;
    move(
      i,
      from.x + (event.clientX - x) * scale,
      from.y + (event.clientY - y) * scale,
    );
  }

  function onKeyDown(event: KeyboardEvent, i: 0 | 1) {
    const arrow = arrows[event.key];
    if (!arrow) return;
    event.preventDefault();
    const step = (event.shiftKey ? 0.02 : 0.002) * Math.max(width, height);
    move(i, ends[i].x + arrow[0] * step, ends[i].y + arrow[1] * step);
  }

  function drawMagnifier(canvas: HTMLCanvasElement | null) {
    const context = canvas?.getContext("2d");
    if (!canvas || !context || active === undefined) return;
    const { x, y } = ends[active];
    const side =
      (magnifierSide / zoom) * (width / (box.current?.clientWidth || width));
    context.fillStyle = "#15324a";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(
      photo,
      x - side / 2,
      y - side / 2,
      side,
      side,
      0,
      0,
      canvas.width,
      canvas.height,
    );
  }

  const outline = reference.corners.map(({ x, y }) => `${x},${y}`).join(" ");
  const line = `M${ends[0].x} ${ends[0].y}L${ends[1].x} ${ends[1].y}`;
  return (
    <div
      ref={box}
      className="relative mx-auto touch-none overflow-hidden rounded-2xl bg-sand-2 select-none"
      style={{
        aspectRatio: `${width} / ${height}`,
        width: `min(100%, ${(56 * width) / height}dvh)`,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- it never leaves the phone */}
      <img
        src={url}
        alt={t("photoAlt")}
        draggable={false}
        className="size-full"
      />
      <svg
        viewBox={`0 0 ${width} ${height}`}
        aria-hidden
        fill="none"
        strokeLinejoin="round"
        strokeLinecap="round"
        className="absolute inset-0 size-full [&_*]:[vector-effect:non-scaling-stroke]"
      >
        <g className="stroke-deep/70" strokeWidth="6">
          <polygon points={outline} />
          <path d={line} />
        </g>
        <polygon
          points={outline}
          className="stroke-turquoise"
          strokeWidth="3"
        />
        <path d={line} className="stroke-white" strokeWidth="3" />
      </svg>

      {([0, 1] as const).map((i) => (
        <button
          key={i}
          type="button"
          aria-label={t("end", { number: i + 1 })}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            grab.current = {
              x: event.clientX,
              y: event.clientY,
              from: ends[i],
            };
            setActive(i);
          }}
          onPointerMove={(event) => onPointerMove(event, i)}
          onPointerUp={() => setActive(undefined)}
          onPointerCancel={() => setActive(undefined)}
          onKeyDown={(event) => {
            if (arrows[event.key]) setActive(i);
            onKeyDown(event, i);
          }}
          onBlur={() => setActive(undefined)}
          className="absolute flex size-13 -translate-1/2 cursor-grab touch-none items-center justify-center rounded-full border-3 border-white bg-coral/15 shadow-[0_0_0_2px_var(--color-deep)] active:cursor-grabbing"
          style={{
            left: `${(100 * ends[i].x) / width}%`,
            top: `${(100 * ends[i].y) / height}%`,
          }}
        >
          <span className="size-1.5 rounded-full bg-white shadow-[0_0_0_1.5px_var(--color-deep)]" />
        </button>
      ))}

      {active !== undefined && (
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute top-2 size-32 overflow-hidden rounded-full border-4 border-white shadow-lg",
            ends[active].x < width / 2 ? "right-2" : "left-2",
          )}
        >
          <canvas
            ref={drawMagnifier}
            width={2 * magnifierSide}
            height={2 * magnifierSide}
            className="size-full"
          />
          <span className="absolute inset-0 m-auto size-2.5 rounded-full border-2 border-white shadow-[0_0_0_1.5px_var(--color-deep)]" />
        </div>
      )}
    </div>
  );
}
