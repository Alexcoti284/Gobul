import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";

import { KIT_VERSION } from "@/data/kit-art";
import { allItems, itemsOf, kindOf, skins, whoOf } from "@/data/rewards";

const files = readdirSync("public/kit");

// Browsers keep them for a year.
test("the drawings have the version of their address", () => {
  const drawings = files.map((file) =>
    readFileSync(`public/kit/${file}`, "utf8"),
  );
  const hash = createHash("sha256").update(drawings.sort().join(""));
  expect(hash.digest("hex").slice(0, 8), 'run "npm run build:kit"').toBe(
    KIT_VERSION,
  );
});

test("everything has its own name and its drawing", () => {
  expect(new Set(allItems).size).toBe(allItems.length);
  const drawn = (["banner", "frame", "avatar"] as const).flatMap((kind) =>
    itemsOf(kind)
      .filter((item) => item !== "plain")
      .map((item) => `${kind}-${item}.svg`),
  );
  expect(files.toSorted()).toEqual(drawn.toSorted());
});

test("a colour says whose it is", () => {
  expect(whoOf("river")).toBe("gobul");
  expect(whoOf("posidonia")).toBe("rumbo");
  for (const skin of Object.values(skins).flat())
    expect(kindOf(skin)).toBe("skin");
});
