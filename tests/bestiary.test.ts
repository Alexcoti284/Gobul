import { describe, expect, it } from "vitest";

import { speciesIds } from "@/data/catalog";
import {
  getBestiary,
  getSpeciesCounts,
  getSpeciesSummary,
} from "@/db/queries/bestiary";
import { listCatches } from "@/db/queries/catches";
import { addPastTrip, startTrip } from "@/lib/trips";

import { hoursAgo, newCatch, newSpot, newUser, tripInput } from "./helpers";

const bass = "dicentrarchus-labrax";

describe("bestiary", () => {
  it("starts empty and counts each species", async () => {
    const user = await newUser();
    expect(await getSpeciesCounts(user.id, user.id)).toEqual({});
    expect(await getSpeciesSummary(user.id, user.id, bass)).toMatchObject({
      count: 0,
      first: null,
      last: null,
      longest: null,
      heaviest: null,
    });

    await newCatch(user.id);
    await newCatch(user.id);
    await newCatch(user.id, { speciesId: "sparus-aurata" });
    const counts = await getSpeciesCounts(user.id, user.id);
    expect(counts).toEqual({ [bass]: 2, "sparus-aurata": 1 });
    expect(speciesIds.filter((id) => counts[id])).toHaveLength(2);
  });

  it("leaves what was not logged out of records and averages", async () => {
    const user = await newUser();
    const at = (hours: number) => hoursAgo(hours).toISOString();
    await newCatch(user.id, { caughtAt: at(50) });
    const longest = await newCatch(user.id, { caughtAt: at(40), length: "50" });
    await newCatch(user.id, {
      caughtAt: at(30),
      length: "40",
      lengthSource: "photo",
    });
    const heaviest = await newCatch(user.id, {
      caughtAt: at(20),
      weight: "1,5",
    });
    await newCatch(user.id, { caughtAt: at(10) });

    const summary = await getSpeciesSummary(user.id, user.id, bass);
    expect(summary).toMatchObject({
      count: 5,
      measured: 2,
      averageLength: 450, // of two fish, not five
      longest: { catchId: longest, value: 500, source: "manual" },
      weighed: 1,
      averageWeight: 1500,
      heaviest: { catchId: heaviest, value: 1500 },
    });
    expect(summary.last!.getTime() - summary.first!.getTime()).toBeCloseTo(
      40 * 3_600_000,
      -4,
    );
  });

  it("shows no records at all when nothing was measured", async () => {
    const user = await newUser();
    await newCatch(user.id);
    expect(await getSpeciesSummary(user.id, user.id, bass)).toMatchObject({
      count: 1,
      measured: 0,
      longest: null,
      weighed: 0,
      heaviest: null,
    });
  });

  it("uses only public catches when someone else looks", async () => {
    const [owner, other] = [await newUser(), await newUser()];
    const shown = await newCatch(owner.id, {
      length: "30",
      caughtAt: hoursAgo(5).toISOString(),
    });
    await newCatch(owner.id, {
      length: "60",
      weight: "3",
      isPublic: "",
      caughtAt: hoursAgo(1).toISOString(),
    });
    await newCatch(owner.id, { speciesId: "sparus-aurata", isPublic: "" });

    expect(await getSpeciesCounts(other.id, owner.id)).toEqual({ [bass]: 1 });
    const seen = await getSpeciesSummary(other.id, owner.id, bass);
    expect(seen).toMatchObject({
      count: 1,
      longest: { catchId: shown, value: 300 },
      averageLength: 300,
      heaviest: null,
    });
    expect(seen.last).toEqual(seen.first);
    expect(
      await listCatches(other.id, { ownerId: owner.id, speciesId: bass }),
    ).toMatchObject([{ id: shown }]);

    expect(await getSpeciesCounts(owner.id, owner.id)).toEqual({
      [bass]: 2,
      "sparus-aurata": 1,
    });
  });

  it("sums up each species for the box", async () => {
    const user = await newUser();
    const [pier, beach] = [await newSpot(user.id), await newSpot(user.id)];
    const first = hoursAgo(50);
    const last = hoursAgo(10);
    expect(await getBestiary(user.id, user.id)).toEqual({});

    await newCatch(user.id, {
      caughtAt: first.toISOString(),
      length: "50",
      spotId: pier.id,
    });
    for (const spot of [beach, beach])
      await newCatch(user.id, {
        caughtAt: last.toISOString(),
        weight: "1,5",
        spotId: spot.id,
      });
    await newCatch(user.id, { speciesId: "sparus-aurata" });

    expect(await getBestiary(user.id, user.id)).toEqual({
      [bass]: {
        count: 3,
        first,
        last,
        longest: 500,
        heaviest: 1500,
        places: [beach.name, pier.name], // the usual one first
      },
      "sparus-aurata": expect.objectContaining({
        count: 1,
        longest: null,
        heaviest: null,
        places: [],
      }),
    });
  });

  it("never names a private place in someone else's box", async () => {
    const [owner, other] = [await newUser(), await newUser()];
    const secret = await newSpot(owner.id);
    const shared = await newSpot(owner.id, true);
    const past = {
      startedAt: hoursAgo(5).toISOString(),
      hours: "2",
      minutes: "0",
      spotId: shared.id,
    };
    const privateTrip = await addPastTrip(
      owner.id,
      tripInput({ ...past, isPublic: "" }),
    );
    const inProgress = await startTrip(
      owner.id,
      tripInput({ spotId: shared.id }),
    );

    await newCatch(owner.id, { spotId: secret.id });
    await newCatch(owner.id, { tripId: privateTrip });
    await newCatch(owner.id, { tripId: inProgress });
    await newCatch(owner.id, { isPublic: "", spotId: shared.id });
    expect((await getBestiary(owner.id, owner.id))[bass]).toMatchObject({
      count: 4,
      places: [shared.name, secret.name],
    });
    expect((await getBestiary(other.id, owner.id))[bass]).toMatchObject({
      count: 3,
      places: [],
    });

    await newCatch(owner.id, { spotId: shared.id });
    expect((await getBestiary(other.id, owner.id))[bass]).toMatchObject({
      count: 4,
      places: [shared.name],
    });
  });
});
