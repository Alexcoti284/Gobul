"use client";

import { useEffect, useRef, useState } from "react";

import type { SpeciesId } from "@/data/catalog";
import { prefersStill } from "@/lib/motion";

import { dash, swim } from "./cast/swim";
import type { Move } from "./ink/move";
import { bringToLife, type Puppet } from "./ink/puppet";
import { SpeciesArt } from "./species-art";

function* live(first = swim): Generator<Move, never> {
  yield first;
  for (;;) {
    yield swim;
    yield swim;
    yield Math.random() < 0.5 ? dash : swim;
  }
}

/** A species that swims. Its lines are the ones of the picture, brought into the
 *  page so that they can be drawn again and again, as those of the cast. */
export function LiveSpecies({
  id,
  className,
}: {
  id: SpeciesId;
  className?: string;
}) {
  const [lines, setLines] = useState<string>();
  const drawing = useRef<SVGSVGElement>(null);
  const puppet = useRef<Puppet>(null);

  useEffect(() => {
    if (prefersStill()) return;
    const request = new AbortController();
    fetch(`/species/${id}.svg`, request)
      .then((response) => response.text())
      .then((file) => setLines(file.replace(/^<svg[^>]*>|<\/svg>\s*$/g, "")))
      .catch(() => {}); // the picture stays
    return () => request.abort();
  }, [id]);

  useEffect(() => {
    if (!lines) return;
    puppet.current = bringToLife(drawing.current!);
    puppet.current.play(live());
    return puppet.current.remove;
  }, [lines]);

  if (!lines) return <SpeciesArt id={id} className={className} />;
  return (
    <svg
      ref={drawing}
      viewBox="0 0 200 120"
      aria-hidden
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={{ overflow: "visible" }}
      onPointerDown={() => puppet.current?.play(live(dash))}
      dangerouslySetInnerHTML={{ __html: lines }}
    />
  );
}
