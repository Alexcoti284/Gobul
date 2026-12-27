import { describe, expect, it } from "vitest";

import { prizes } from "@/data/rewards";
import { titles } from "@/data/titles";
import { db } from "@/db";
import { getChests, getStreak } from "@/db/queries/rewards";
import { getFeats } from "@/db/queries/titles";
import { getProfile } from "@/db/queries/users";
import { catches } from "@/db/schema";
import { deleteCatch } from "@/lib/catches";
import { newsOf, openChest, takeTitle, wear } from "@/lib/rewards";
import { mondayOf, streakOf } from "@/lib/streak";
import { addPastTrip, startTrip } from "@/lib/trips";

import { errorCode, hoursAgo, newCatch, newUser, tripInput } from "./helpers";

const madrid = "Europe/Madrid";
const WEEK = 7 * 24;

// Straight to the database, because the same goes for any way of logging them.
const catchesAgo = (userId: string, hours: number[]) =>
  db
    .insert(catches)
    .values(
      hours.map((ago) => ({
        userId,
        speciesId: "sparus-aurata",
        caughtAt: hoursAgo(ago),
      })),
    )
    .returning({ id: catches.id });

describe("weekly streak", () => {
  const now = "2026-12-21";

  it("adds up weeks and forgives one off, but not two", () => {
    expect(streakOf([], now)).toMatchObject({ weeks: 0, best: 0 });
    expect(streakOf([now], now)).toMatchObject({
      weeks: 1,
      best: 1,
      fishedThisWeek: true,
      lastChance: false,
    });
    // Fished last week and nothing yet this one: still on.
    expect(streakOf(["2026-12-07", "2026-12-14"], now)).toMatchObject({
      weeks: 2,
      fishedThisWeek: false,
      lastChance: false,
    });
    // A week off in between, which does not count.
    expect(streakOf(["2026-12-21", "2026-12-07"], now).weeks).toBe(2);
    expect(streakOf(["2026-11-30", "2026-12-07"], now)).toMatchObject({
      weeks: 2,
      lastChance: true,
    });
    // Two weeks off end it, though the best one is kept.
    const broken = ["2026-11-16", "2026-11-23", "2026-11-30"];
    expect(streakOf(broken, now)).toMatchObject({ weeks: 0, best: 3 });
    expect(streakOf([...broken, now], now)).toMatchObject({
      weeks: 1,
      best: 3,
    });
    // As far back as a catch can be.
    expect(streakOf(["2001-09-10", "2001-09-03", "1969-12-29"], now).best).toBe(
      2,
    );
  });

  it("shows the last eight weeks", () => {
    const { recent } = streakOf(["2026-12-14", "2026-11-02"], now);
    expect(recent.map(({ week }) => week)).toEqual([
      "2026-11-02",
      "2026-11-09",
      "2026-11-16",
      "2026-11-23",
      "2026-11-30",
      "2026-12-07",
      "2026-12-14",
      "2026-12-21",
    ]);
    expect(recent.map(({ fished }) => Number(fished)).join("")).toBe(
      "10000010",
    );
  });

  it("starts the week on the Monday of the angler", () => {
    const sundayNight = new Date("2026-12-20T23:30:00Z");
    expect(mondayOf(sundayNight, madrid)).toBe("2026-12-21");
    expect(mondayOf(sundayNight, "Atlantic/Canary")).toBe("2026-12-14");
    expect(mondayOf(new Date("2026-12-27T12:00:00Z"), madrid)).toBe(
      "2026-12-21",
    );
  });

  it("counts blank trips, also the one in progress", async () => {
    const user = await newUser();
    expect((await getStreak(user.id, user.id, madrid)).weeks).toBe(0);
    await addPastTrip(
      user.id,
      tripInput({
        startedAt: hoursAgo(WEEK).toISOString(),
        hours: "2",
        minutes: "",
      }),
    );
    await startTrip(user.id, tripInput());
    expect(await getStreak(user.id, user.id, madrid)).toMatchObject({
      weeks: 2,
      fishedThisWeek: true,
    });
  });

  it("does not tell anyone else about private outings", async () => {
    const [owner, other] = [await newUser(), await newUser()];
    await newCatch(owner.id, { isPublic: "" });
    await startTrip(owner.id, tripInput());
    expect(await getStreak(other.id, owner.id, madrid)).toMatchObject({
      weeks: 0,
      best: 0,
    });
    await newCatch(owner.id);
    expect((await getStreak(other.id, owner.id, madrid)).weeks).toBe(1);
  });
});

describe("chests", () => {
  it("come with the first catch, every five and every four weeks", async () => {
    const user = await newUser();
    const waiting = async () => (await getChests(user.id, madrid)).waiting;
    expect(await waiting()).toBe(0);
    await catchesAgo(user.id, [2]);
    expect(await waiting()).toBe(1);
    await catchesAgo(user.id, [2, 2, 2]);
    expect(await waiting()).toBe(1);
    await catchesAgo(user.id, [2]);
    expect(await waiting()).toBe(2);
    await catchesAgo(user.id, [WEEK, 2 * WEEK, 3 * WEEK]);
    expect(await waiting()).toBe(3);
  });

  it("hold something new each time, until there is nothing left", async () => {
    const user = await newUser();
    await catchesAgo(user.id, Array(5 * prizes.length).fill(2));
    const won = [];
    for (let chest = 1; chest <= prizes.length; chest++) {
      expect((await getChests(user.id, madrid)).waiting).toBe(
        prizes.length - won.length,
      );
      won.push(await openChest(user.id, chest, madrid));
    }
    expect(won.toSorted()).toEqual(prizes.toSorted());
    expect((await getChests(user.id, madrid)).waiting).toBe(0);
    expect(await errorCode(openChest(user.id, prizes.length + 1, madrid))).toBe(
      "noChest",
    );
  });

  it("give the same prize when they are opened twice", async () => {
    const user = await newUser();
    await catchesAgo(user.id, [2]);
    const [first, second] = await Promise.all([
      openChest(user.id, 1, madrid),
      openChest(user.id, 1, madrid),
    ]);
    expect(second).toBe(first);
    expect(await openChest(user.id, 1, madrid)).toBe(first);
    expect((await getChests(user.id, madrid)).owned).toEqual([first]);
  });

  it("cannot be opened before they are earned", async () => {
    const user = await newUser();
    expect(await errorCode(openChest(user.id, 1, madrid))).toBe("noChest");
    await catchesAgo(user.id, [2]);
    for (const chest of [0, 2, -1]) {
      expect(await errorCode(openChest(user.id, chest, madrid))).toBe(
        "noChest",
      );
    }
  });

  it("are not taken back when catches are deleted", async () => {
    const user = await newUser();
    const id = await newCatch(user.id);
    const item = await openChest(user.id, 1, madrid);
    await deleteCatch(user.id, id);
    expect(await getChests(user.id, madrid)).toMatchObject({
      owned: [item],
      waiting: 0,
    });
    // The same catch again does not bring another one.
    await newCatch(user.id);
    expect((await getChests(user.id, madrid)).waiting).toBe(0);
  });

  it("are announced by the catch that brings them", async () => {
    const user = await newUser();
    const first = await newCatch(user.id);
    expect(await newsOf(user.id, first, madrid)).toMatchObject({
      streak: { weeks: 1 },
      chest: 1,
      titles: ["deckhand"],
    });
    const second = await newCatch(user.id);
    expect(await newsOf(user.id, second, madrid)).toEqual({
      streak: null,
      chest: 0,
      titles: [],
    });
  });
});

describe("what a profile wears", () => {
  it("has to be theirs", async () => {
    const [user, other] = [await newUser(), await newUser()];
    const look = async () => (await getProfile(user.username))!;

    await catchesAgo(user.id, [2]);
    const item = await openChest(user.id, 1, madrid);
    await wear(user, item);
    expect(Object.values(await look())).toContain(item);
    expect(await errorCode(wear(other, item))).toBe("notFound");
    await expect(wear(user, "top-hat")).rejects.toThrow("notFound");

    // Back to what belongs to everybody.
    const first = {
      skin: "river",
      hat: "felt",
      banner: "stream",
      frame: "plain",
      avatar: "face-candil",
    };
    for (const item of Object.values(first)) await wear(user, item);
    expect(await look()).toMatchObject(first);
  });

  it("can be the drawing of a species that they have caught", async () => {
    const user = await newUser();
    const picture = "conger-conger";
    await wear(user, "sparus-aurata"); // one of those for everybody
    expect(await errorCode(wear(user, picture))).toBe("notFound");
    await newCatch(user.id, { speciesId: picture, isPublic: "" });
    await wear(user, picture);
    expect((await getProfile(user.username))!.avatar).toBe(picture);
  });
});

describe("titles", () => {
  it("can only be shown by whoever has earned them", async () => {
    const user = await newUser();
    const shown = async () => (await getProfile(user.username))!.title;
    const take = (title: string | null) => takeTitle(user.id, title, madrid);

    expect(await errorCode(take("deckhand"))).toBe("notFound");
    await newCatch(user.id);
    await take("deckhand");
    expect(await shown()).toBe("deckhand");
    expect(await errorCode(take("oldsalt"))).toBe("notFound");
    await expect(take("admiral")).rejects.toThrow("notFound");
    await take(null);
    expect(await shown()).toBeNull();
  });

  it("count what each one asks for, also in private", async () => {
    const user = await newUser();
    expect(await getFeats(user.id, madrid)).toEqual(
      Object.fromEntries(Object.keys(titles).map((title) => [title, 0])),
    );
    const caught = {
      userId: user.id,
      speciesId: "sparus-aurata",
      caughtAt: new Date("2026-06-10T10:00:00Z"),
      isPublic: false,
    };
    await db.insert(catches).values([
      caught,
      { ...caught, released: true },
      { ...caught, speciesId: "cyprinus-carpio", released: false },
      { ...caught, lengthMm: 1000, lengthSource: "photo" },
      { ...caught, lengthMm: 999, lengthSource: "manual" },
      // 05:00, 07:59, 08:00, 20:59, 21:00 and 04:59 in Madrid.
      { ...caught, caughtAt: new Date("2026-06-10T03:00:00Z") },
      { ...caught, caughtAt: new Date("2026-06-10T05:59:00Z") },
      { ...caught, caughtAt: new Date("2026-06-10T06:00:00Z") },
      { ...caught, caughtAt: new Date("2026-06-10T18:59:00Z") },
      { ...caught, caughtAt: new Date("2026-06-10T19:00:00Z") },
      { ...caught, caughtAt: new Date("2026-06-10T02:59:00Z") },
    ]);
    await startTrip(user.id, tripInput()); // not over yet
    await addPastTrip(
      user.id,
      tripInput({
        startedAt: hoursAgo(WEEK).toISOString(),
        hours: "2",
        minutes: "",
      }),
    );
    expect(await getFeats(user.id, madrid)).toMatchObject({
      deckhand: 11,
      aboard: 1,
      oldsalt: 1,
      riversoul: 1,
      fieldguide: 2,
      wholebook: 2,
      gentlehands: 1,
      bigfish: 1,
      truemeasure: 1,
      firstlight: 2,
      nightowl: 2,
      coast: 0,
      company: 0,
    });
  });
});
