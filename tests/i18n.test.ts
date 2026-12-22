import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import {
  parse,
  TYPE,
  type MessageFormatElement,
} from "@formatjs/icu-messageformat-parser";
import { describe, expect, it } from "vitest";

import { gearTypes, modalities, speciesIds } from "@/data/catalog";
import { matchLocale } from "@/i18n/match-locale";
import en from "@/messages/en.json";
import es from "@/messages/es.json";

type Tree = { [key: string]: string | Tree };

const flatten = (tree: Tree, prefix = ""): [string, string][] =>
  Object.entries(tree).flatMap(([key, value]) =>
    typeof value === "string"
      ? [[prefix + key, value] as [string, string]]
      : flatten(value, `${prefix}${key}.`),
  );

const spanish = new Map(flatten(es));
const english = new Map(flatten(en));

// Names of the variables and tags of a message: "{count}", "<link>". Throws if
// its syntax is wrong.
function slots(text: string) {
  const names = new Set<string>();
  const visit = (parts: MessageFormatElement[]) => {
    for (const part of parts) {
      if (part.type === TYPE.literal || part.type === TYPE.pound) continue;
      names.add(part.value);
      if (part.type === TYPE.tag) visit(part.children);
      if ("options" in part) {
        Object.values(part.options).forEach(({ value }) => visit(value));
      }
    }
  };
  visit(parse(text));
  return [...names].sort();
}

describe("translations", () => {
  it("have the same keys in Spanish and English", () => {
    expect([...english.keys()].filter((key) => !spanish.has(key))).toEqual([]);
    expect([...spanish.keys()].filter((key) => !english.has(key))).toEqual([]);
  });

  it("are never empty", () => {
    const empty = [...spanish, ...english].filter(([, text]) => !text.trim());
    expect(empty).toEqual([]);
  });

  it("use the same variables and tags in both languages", () => {
    const different = [...spanish].filter(
      ([key, text]) =>
        slots(text).join() !== slots(english.get(key) ?? "").join(),
    );
    expect(different).toEqual([]);
  });

  it("name every species, modality and type of gear", () => {
    const missing = (names: object, ids: readonly string[]) =>
      ids.filter((id) => !(id in names));
    for (const messages of [es, en]) {
      expect(missing(messages.species, speciesIds)).toEqual([]);
      expect(missing(messages.modality, modalities)).toEqual([]);
      expect(missing(messages.gearType, gearTypes)).toEqual([]);
    }
  });

  it("exist for every literal key used in the code", () => {
    const files = ["app", "components", "lib", "actions"].flatMap((dir) =>
      readdirSync(dir, { recursive: true, encoding: "utf8" })
        .filter((file) => /\.tsx?$/.test(file))
        .map((file) => path.join(dir, file)),
    );
    // Either `const t = useTranslations("scope")` or `t("key")`, in order, so
    // each key is looked up in the scope declared just before it.
    const pattern =
      /const (\w+) = (?:await )?(?:use|get)Translations\((?:"([\w.]+)")?\)|\b(\w+)(?:\.(?:rich|has))?\(\s*"([\w.-]+)"/g;
    const missing = files.flatMap((file) => {
      const scopes = new Map<string, string>();
      const keys: string[] = [];
      for (const [, name, scope, used, key] of readFileSync(
        file,
        "utf8",
      ).matchAll(pattern)) {
        if (name) scopes.set(name, scope ? `${scope}.` : "");
        else if (scopes.has(used)) keys.push(scopes.get(used) + key);
      }
      return keys
        .filter((key) => !spanish.has(key) || !english.has(key))
        .map((key) => `${file}: ${key}`);
    });
    expect(missing).toEqual([]);
  });
});

describe("language of the first visit", () => {
  it.each([
    ["es-ES,es;q=0.9,en;q=0.8", "es"],
    ["en-GB,en;q=0.9", "en"],
    ["ca-ES,ca;q=0.9,es;q=0.8,en;q=0.7", "es"],
    ["fr-FR,fr;q=0.9,en;q=0.5,es;q=0.6", "es"],
    ["fr-FR,fr;q=0.9", "en"],
    ["", "en"],
    [null, "en"],
  ])("%s -> %s", (header, locale) => {
    expect(matchLocale(header)).toBe(locale);
  });
});
