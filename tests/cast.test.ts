import { createElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import { Candil, candil } from "@/components/cast/candil";
import { Cranc, cranc } from "@/components/cast/cranc";
import { Gavina, gavina } from "@/components/cast/gavina";
import { Gobul, gobul } from "@/components/cast/gobul";
import type { Moves } from "@/components/cast/moves";
import { Rumbo, rumbo } from "@/components/cast/rumbo";
import { readTrack } from "@/components/ink/move";
import { readPath } from "@/components/ink/path";
import type { Who } from "@/data/characters";

const cast: [Who, ReactElement, Moves][] = [
  ["gobul", createElement(Gobul, { skin: "river", hat: "buoy" }), gobul],
  ["gavina", createElement(Gavina, { skin: "hooded", hat: "pirate" }), gavina],
  ["cranc", createElement(Cranc, { skin: "bluecrab", hat: "crown" }), cranc],
  ["candil", createElement(Candil, { skin: "abyss", hat: "straw" }), candil],
  ["rumbo", createElement(Rumbo, { skin: "coralred", hat: "sailor" }), rumbo],
];

/** The drawings of each Shape: { mouth: [{ shy: "M…", smile: "M…" }] }. */
function shapesOf(html: string) {
  const shapes: Record<string, Record<string, string>[]> = {};
  for (const [, place, keys] of html.matchAll(
    /data-shape="([^"]+)" data-usual="[^"]+" data-keys="([^"]+)"/g,
  ))
    (shapes[place] ??= []).push(JSON.parse(keys.replaceAll("&quot;", '"')));
  return shapes;
}

const isInOrder = (times: number[]) =>
  times.every((time, i) => i === 0 || time >= times[i - 1]);

// A mistake in a name or in a time would only leave that piece still.
test.each(cast)("%s has every piece that moves", (_, drawing, moves) => {
  const html = renderToStaticMarkup(drawing);
  const shapes = shapesOf(html);
  const { whims, ...gestures } = moves;

  for (const move of [...Object.values(gestures), ...whims]) {
    const { seconds, still, parts = {}, looks = {} } = move;
    expect(still).toBeLessThan(seconds);

    for (const [name, track] of Object.entries(parts)) {
      expect(html).toContain(`data-part="${name}"`);
      const times = readTrack(track).map(({ at }) => at);
      expect(isInOrder(times), track).toBe(true);
      expect(times.at(-1), track).toBeLessThanOrEqual(seconds + 0.01);
    }
    for (const [place, track] of Object.entries(looks)) {
      const steps = track.split(", ").map((step) => step.split(" "));
      expect(isInOrder(steps.map(([at]) => Number(at))), track).toBe(true);
      for (const [, name] of steps)
        if (shapes[place]) expect(shapes[place][0]).toHaveProperty(name);
        else expect(html).toContain(`data-look="${place}" data-name="${name}"`);
    }
  }
});

// Otherwise it could not go from one to the next.
test.each(cast)("%s keeps the same curves when it changes", (_, drawing) => {
  for (const places of Object.values(shapesOf(renderToStaticMarkup(drawing))))
    for (const keys of places) {
      const curves = Object.values(keys).map((d) =>
        readPath(d).map(({ points }) => points.length),
      );
      for (const lengths of curves) expect(lengths).toEqual(curves[0]);
    }
});

// The pen only knows about paths.
test.each(cast)("%s is all lines", (_, drawing) => {
  expect(renderToStaticMarkup(drawing)).not.toMatch(
    /<(circle|ellipse|rect|line|poly)/,
  );
});
