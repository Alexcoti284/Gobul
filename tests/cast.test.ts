import { createElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import { Cranc, cranc } from "@/components/cast/cranc";
import { Gavina, gavina } from "@/components/cast/gavina";
import { Gobul, gobul } from "@/components/cast/gobul";
import { lookFrames, partFrames, type Moves } from "@/components/cast/move";
import { Pua, pua } from "@/components/cast/pua";
import { Rumbo, rumbo } from "@/components/cast/rumbo";
import type { Who } from "@/data/characters";

const cast: [Who, ReactElement, Moves][] = [
  ["gobul", createElement(Gobul, { skin: "river" }), gobul],
  ["gavina", createElement(Gavina), gavina],
  ["cranc", createElement(Cranc), cranc],
  ["pua", createElement(Pua), pua],
  ["rumbo", createElement(Rumbo), rumbo],
];

// A mistake in a name or in a time would only leave that piece still.
test.each(cast)("%s has every piece that moves", (_, drawing, moves) => {
  const html = renderToStaticMarkup(drawing);
  const { whims, ...gestures } = moves;

  for (const move of [...Object.values(gestures), ...whims]) {
    const { seconds, still, parts = {}, looks = {} } = move;
    expect(still).toBeLessThan(seconds);

    const tracks: Keyframe[][] = [];
    for (const [name, track] of Object.entries(parts)) {
      expect(html).toContain(`data-part="${name}"`);
      tracks.push(partFrames(track, seconds));
    }
    for (const [place, track] of Object.entries(looks)) {
      for (const step of track.split(", ")) {
        const name = step.split(" ")[1];
        expect(html).toContain(`data-look="${place}" data-name="${name}"`);
      }
      tracks.push(lookFrames(track, { name: "", usual: "", seconds }));
    }
    for (const frames of tracks) {
      const times = frames.map(({ offset }) => offset!);
      expect(times).toEqual(times.toSorted((a, b) => a - b));
      expect([times[0], times.at(-1)]).toEqual([0, 1]);
    }
  }
});
