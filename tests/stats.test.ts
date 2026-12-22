import { describe, expect, it } from "vitest";

import { db } from "@/db";
import { getRanking } from "@/db/queries/ranking";
import { getStats } from "@/db/queries/stats";
import { catches } from "@/db/schema";
import { addMonths, currentMonth, isMonth } from "@/lib/months";
import { addPastTrip, startTrip } from "@/lib/trips";

import { newCatch, newUser, tripInput } from "./helpers";

const bass = "dicentrarchus-labrax";
const bream = "sparus-aurata";

const tripOn = (userId: string, startedAt: string, hours: string) =>
  addPastTrip(
    userId,
    tripInput({ startedAt, hours, minutes: "30", isPublic: "" }),
  );

describe("statistics", () => {
  it("is empty for someone new", async () => {
    const user = await newUser();
    const stats = await getStats(user.id, "Europe/Madrid");
    expect(stats).toMatchObject({
      years: [],
      trips: 0,
      minutes: 0,
      catches: 0,
      species: [],
    });
    expect(stats.months).toHaveLength(12);
    expect(stats.months.at(-1)).toEqual({
      month: currentMonth(),
      catches: 0,
      minutes: 0,
    });
  });

  it("adds everything up, and leaves out what was not logged", async () => {
    const [user, other] = [await newUser(), await newUser()];
    await tripOn(user.id, "2024-05-10T06:00:00Z", "3");
    await tripOn(user.id, "2024-05-20T06:00:00Z", "1");
    await startTrip(user.id, tripInput()); // still going on: no hours yet
    await newCatch(other.id, { length: "99" });

    const on = (day: number) => `2024-05-${day}T08:00:00Z`;
    await newCatch(user.id, { caughtAt: on(10), isPublic: "" });
    const longest = await newCatch(user.id, { caughtAt: on(11), length: "50" });
    await newCatch(user.id, { caughtAt: on(12), length: "50" }); // a tie
    const heaviest = await newCatch(user.id, {
      caughtAt: on(13),
      weight: "2",
    });
    await newCatch(user.id, { caughtAt: on(14), speciesId: bream });

    const stats = await getStats(user.id, "Europe/Madrid", "2024");
    expect(stats).toMatchObject({
      years: ["2024"],
      trips: 2,
      minutes: 5 * 60,
      catches: 5,
      species: [
        {
          id: bass,
          count: 4,
          longest: 500,
          longestId: longest,
          heaviest: 2000,
          heaviestId: heaviest,
        },
        {
          id: bream,
          count: 1,
          longest: null,
          longestId: null,
          heaviest: null,
          heaviestId: null,
        },
      ],
    });
    expect(stats.months.map(({ month }) => month)).toEqual(
      Array.from({ length: 12 }, (_, i) => addMonths("2024-01", i)),
    );
    expect(stats.months[4]).toEqual({
      month: "2024-05",
      catches: 5,
      minutes: 300,
    });
  });

  it("splits months and years in the angler's time zone", async () => {
    const user = await newUser();
    // New Year already in Barcelona, still 2023 in the Canary Islands.
    await newCatch(user.id, { caughtAt: "2023-12-31T23:30:00Z", length: "40" });
    await newCatch(user.id, { caughtAt: "2023-06-15T10:00:00Z" });

    const madrid = await getStats(user.id, "Europe/Madrid", "2024");
    expect(madrid).toMatchObject({
      years: ["2024", "2023"],
      catches: 1,
      species: [{ id: bass, count: 1, longest: 400 }],
    });
    expect(madrid.months[0]).toMatchObject({ month: "2024-01", catches: 1 });

    const canary = await getStats(user.id, "Atlantic/Canary", "2023");
    expect(canary).toMatchObject({ years: ["2023"], catches: 2 });
    expect(canary.months[11]).toMatchObject({ month: "2023-12", catches: 1 });
  });
});

// Each test has a month to itself: the ranking is about everybody.
describe("monthly ranking", () => {
  it("counts public catches of the month, and ties share a place", async () => {
    const [first, tied, alsoTied, hidden] = [
      await newUser(),
      await newUser(),
      await newUser(),
      await newUser(),
    ];
    const caughtAt = "2003-04-15T10:00:00Z";
    for (let i = 0; i < 3; i++) await newCatch(first.id, { caughtAt });
    await newCatch(tied.id, { caughtAt });
    await newCatch(tied.id, { caughtAt });
    await newCatch(alsoTied.id, { caughtAt });
    await newCatch(alsoTied.id, { caughtAt, speciesId: bream });
    for (let i = 0; i < 9; i++) {
      await newCatch(hidden.id, { caughtAt, isPublic: "" });
    }

    expect(await getRanking(tied.id, "2003-04")).toMatchObject([
      { username: first.username, position: 1, catches: 3, species: 1 },
      { username: alsoTied.username, position: 2, catches: 2, species: 2 },
      { username: tied.username, position: 2, catches: 2, species: 1 },
    ]);
    expect(await getRanking(tied.id, "2003-03")).toEqual([]);
  });

  it("starts and ends the month in Spanish time, for everyone", async () => {
    const user = await newUser();
    // In summer Madrid is two hours ahead of UTC.
    await newCatch(user.id, { caughtAt: "2004-06-30T21:59:00Z" });
    await newCatch(user.id, { caughtAt: "2004-06-30T22:00:00Z" });
    expect(await getRanking(user.id, "2004-06")).toMatchObject([
      { catches: 1 },
    ]);
    expect(await getRanking(user.id, "2004-07")).toMatchObject([
      { catches: 1 },
    ]);
  });

  it("shows the top 50 and always your own place", async () => {
    const caughtAt = new Date("2005-08-15T10:00:00Z");
    const catchesOf = (userId: string, amount: number) =>
      Array.from({ length: amount }, () => ({
        userId,
        speciesId: bass,
        caughtAt,
      }));
    const top = await Promise.all(Array.from({ length: 51 }, newUser));
    const last = await newUser();
    await db
      .insert(catches)
      .values([
        ...top.flatMap(({ id }) => catchesOf(id, 2)),
        ...catchesOf(last.id, 1),
      ]);

    const seenByLast = await getRanking(last.id, "2005-08");
    expect(seenByLast.at(-1)).toMatchObject({ id: last.id, position: 52 });
    expect(
      (await getRanking(top[0].id, "2005-08")).some(({ id }) => id === last.id),
    ).toBe(false);
  });
});

it("handles months as text", () => {
  expect(addMonths("2024-12", 1)).toBe("2025-01");
  expect(addMonths("2024-01", -1)).toBe("2023-12");
  expect(addMonths("2024-03", -15)).toBe("2022-12");
  expect(isMonth(currentMonth())).toBe(true);
  for (const wrong of ["2024-13", "2024-00", "2024-1", "1999-12", "", ["x"]]) {
    expect(isMonth(wrong)).toBe(false);
  }
});
