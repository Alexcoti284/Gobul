import { randomUUID } from "node:crypto";
import { inspect } from "node:util";
import { describe, expect, it } from "vitest";

import { db } from "@/db";
import { getCatch } from "@/db/queries/catches";
import { listGear } from "@/db/queries/gear";
import { getOwnSpots, listSpots } from "@/db/queries/spots";
import { getTrip } from "@/db/queries/trips";
import { spots } from "@/db/schema";
import { deleteGear, saveGear } from "@/lib/gear";
import { deleteSpot, saveSpot } from "@/lib/spots";
import { addPastTrip, startTrip } from "@/lib/trips";

import {
  errorCode,
  hoursAgo,
  newCatch,
  newGear,
  newSpot,
  newUser,
  tripInput,
} from "./helpers";

const spotInput = (fields: Record<string, string> = {}) => ({
  name: "The old pier",
  lat: "42.345678",
  lng: "3.123456",
  notes: "",
  isPublic: "",
  ...fields,
});

describe("spots", () => {
  it("are private unless the angler says otherwise", async () => {
    const [owner, other] = [await newUser(), await newUser()];
    const id = await saveSpot(owner.id, null, spotInput());

    expect(await listSpots(owner.id)).toContainEqual(
      expect.objectContaining({
        id,
        name: "The old pier",
        lat: 42.345678,
        lng: 3.123456,
        notes: null,
        isPublic: false,
        isMine: true,
      }),
    );
    const seen = (await listSpots(other.id)).map((spot) => spot.id);
    expect(seen).not.toContain(id);

    await saveSpot(owner.id, id, spotInput({ isPublic: "on" }));
    expect(await listSpots(other.id)).toContainEqual(
      expect.objectContaining({ id, isMine: false, lat: 42.345678 }),
    );
    expect(await getOwnSpots(other.id)).toEqual([]);
  });

  it("never leak through a public catch or trip", async () => {
    const [owner, other] = [await newUser(), await newUser()];
    const spot = await newSpot(owner.id);
    const tripId = await addPastTrip(
      owner.id,
      tripInput({
        startedAt: hoursAgo(5).toISOString(),
        hours: "2",
        minutes: "0",
        spotId: spot.id,
      }),
    );
    const catchId = await newCatch(owner.id, { spotId: spot.id });

    const seen = JSON.stringify([
      await getTrip(other.id, tripId),
      await getCatch(other.id, catchId),
      await listSpots(other.id),
    ]);
    for (const secret of [
      spot.id,
      spot.name,
      spot.notes!,
      String(spot.lat),
      String(spot.lng),
    ]) {
      expect(seen).not.toContain(secret);
    }
    expect(await getCatch(other.id, catchId)).toMatchObject({ spot: "hidden" });
  });

  it("stay out of the logs when a query fails", async () => {
    const error = await db
      .insert(spots)
      .values({
        userId: randomUUID(),
        name: "The old pier",
        lat: 42.3,
        lng: 3.1,
      })
      .catch((error: unknown) => error);

    expect(inspect(error)).toContain("violates foreign key constraint");
    expect(inspect(error)).not.toMatch(/The old pier|42\.3/);
  });

  it("count only the catches the viewer may see", async () => {
    const [owner, other] = [await newUser(), await newUser()];
    const spot = await newSpot(owner.id, true);
    await newCatch(owner.id, { spotId: spot.id });
    await newCatch(owner.id, { spotId: spot.id, isPublic: "" });
    const countFor = async (viewer: string) =>
      (await listSpots(viewer)).find(({ id }) => id === spot.id)?.catches;
    expect(await countFor(owner.id)).toBe(2);
    expect(await countFor(other.id)).toBe(1);
  });

  it("are taken from the trip by the catches without one, as private as they are", async () => {
    const [owner, other] = [await newUser(), await newUser()];
    const spot = await newSpot(owner.id);
    const shared = await newSpot(owner.id, true);
    const past = {
      startedAt: hoursAgo(5).toISOString(),
      hours: "2",
      minutes: "0",
    };
    const catchFrom = async (trip: Promise<string>, spotId = "") =>
      newCatch(owner.id, { tripId: await trip, spotId });
    const add = (fields: Record<string, string>) =>
      addPastTrip(owner.id, tripInput({ ...past, ...fields }));

    const atSecret = await catchFrom(add({ spotId: spot.id }));
    expect(await getCatch(owner.id, atSecret)).toMatchObject({
      spot: { id: spot.id },
      hasOwnSpot: false,
      trip: { hasSpot: true },
    });
    const seen = await getCatch(other.id, atSecret);
    expect(seen).toMatchObject({ spot: "hidden" });
    expect(JSON.stringify(seen)).not.toContain(spot.id);

    const atShared = await catchFrom(add({ spotId: shared.id }));
    expect(await getCatch(other.id, atShared)).toMatchObject({
      spot: { id: shared.id },
    });
    const elsewhere = await catchFrom(add({ spotId: shared.id }), spot.id);
    expect(await getCatch(owner.id, elsewhere)).toMatchObject({
      spot: { id: spot.id },
      hasOwnSpot: true,
    });

    // Not even a public spot is told if the trip is private or still going on.
    const inPrivate = await catchFrom(add({ spotId: shared.id, isPublic: "" }));
    const inProgress = await catchFrom(
      startTrip(owner.id, tripInput({ spotId: shared.id })),
    );
    for (const id of [inPrivate, inProgress]) {
      expect(await getCatch(other.id, id)).toMatchObject({
        spot: null,
        trip: null,
      });
      expect(await getCatch(owner.id, id)).toMatchObject({
        spot: { id: shared.id },
      });
    }

    const countFor = async (viewer: string, id: string) =>
      (await listSpots(viewer)).find((spot) => spot.id === id)?.catches;
    expect(await countFor(owner.id, spot.id)).toBe(2);
    expect(await countFor(owner.id, shared.id)).toBe(3);
    expect(await countFor(other.id, shared.id)).toBe(1);
  });

  it("can only be changed or deleted by their owner", async () => {
    const [owner, other] = [await newUser(), await newUser()];
    const spot = await newSpot(owner.id, true);
    const change = saveSpot(other.id, spot.id, spotInput({ name: "Mine now" }));
    expect(await errorCode(change)).toBe("notFound");
    expect(await errorCode(deleteSpot(other.id, spot.id))).toBe("notFound");
    expect(await getOwnSpots(owner.id)).toEqual([
      { id: spot.id, name: spot.name },
    ]);
  });

  it("reject places outside the map", async () => {
    const user = await newUser();
    for (const [axis, value] of [
      ["lat", "91"],
      ["lng", "-181"],
      ["lat", ""],
      ["lat", "x"],
    ]) {
      const wrong = spotInput({ [axis]: value });
      await expect(saveSpot(user.id, null, wrong)).rejects.toThrow();
    }
    await expect(
      saveSpot(user.id, null, spotInput({ name: "  " })),
    ).rejects.toThrow("required");
  });

  it("leave their catches behind when deleted", async () => {
    const user = await newUser();
    const spot = await newSpot(user.id);
    const catchId = await newCatch(user.id, { spotId: spot.id });
    await deleteSpot(user.id, spot.id);
    expect(await getCatch(user.id, catchId)).toMatchObject({ spot: null });
  });
});

describe("gear", () => {
  const input = { type: "rod", name: "Old faithful", brand: "", notes: "" };

  it("is created, edited and deleted by its owner only", async () => {
    const [owner, other] = [await newUser(), await newUser()];
    const id = await saveGear(owner.id, null, input);
    expect(await listGear(owner.id)).toEqual([
      {
        id,
        type: "rod",
        name: "Old faithful",
        brand: null,
        notes: null,
        trips: 0,
      },
    ]);
    expect(await listGear(other.id)).toEqual([]);

    expect(await errorCode(saveGear(other.id, id, input))).toBe("notFound");
    expect(await errorCode(deleteGear(other.id, id))).toBe("notFound");

    await saveGear(owner.id, id, { ...input, type: "reel", brand: "Abyss" });
    expect(await listGear(owner.id)).toMatchObject([
      { id, type: "reel", brand: "Abyss" },
    ]);
    await deleteGear(owner.id, id);
    expect(await listGear(owner.id)).toEqual([]);
  });

  it("counts the trips it was used on", async () => {
    const user = await newUser();
    const item = await newGear(user.id);
    await addPastTrip(
      user.id,
      tripInput({
        startedAt: hoursAgo(5).toISOString(),
        hours: "1",
        minutes: "0",
        gearIds: [item.id],
      }),
    );
    expect(await listGear(user.id)).toMatchObject([{ id: item.id, trips: 1 }]);
  });
});
