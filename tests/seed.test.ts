import { expect, test } from "vitest";

import { speciesIds } from "@/data/catalog";
import { demo } from "@/scripts/seed/anglers";

test("the demo account goes after every species", () => {
  const wanted = demo.plans.flatMap(({ species }) => species);
  expect(speciesIds.filter((id) => !wanted.includes(id))).toEqual([]);
});
