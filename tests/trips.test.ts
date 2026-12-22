import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";

import { db } from "@/db";
import { getCatch } from "@/db/queries/catches";
import { getActiveTrip, getTrip, listTrips } from "@/db/queries/trips";
import { trips } from "@/db/schema";
import {
  addPastTrip,
  deleteTrip,
  finishTrip,
  startTrip,
  updateTrip,
} from "@/lib/trips";

import {
  errorCode,
  hoursAgo,
  newCatch,
  newGear,
  newSpot,
  newUser,
  tripInput,
} from "./helpers";

const past = (fields: Record<string, unknown> = {}) =>
  tripInput({
    startedAt: hoursAgo(10).toISOString(),
    hours: "3",
    minutes: "30",
    ...fields,
  });

const minutesOf = async (id: string) => {
  const [trip] = await db.select().from(trips).where(eq(trips.id, id));
  return (
    trip.endedAt && (trip.endedAt.getTime() - trip.startedAt.getTime()) / 60_000
  );
};

describe("a trip in progress", () => {
  it("starts empty, one at a time, and can finish without catches", async () => {
    const user = await newUser();
    const id = await startTrip(user.id, tripInput());
    expect(await getActiveTrip(user.id)).toMatchObject({ id });
    expect(await errorCode(startTrip(user.id, tripInput()))).toBe("tripActive");

    await finishTrip(user.id, id, { notes: "Not a bite", isPublic: "on" });
    expect(await getActiveTrip(user.id)).toBeNull();
    expect(await listTrips(user.id, user.id)).toMatchObject([
      { id, catches: 0 },
    ]);
    expect(await getTrip(user.id, id)).toMatchObject({
      notes: "Not a bite",
      modality: null,
      spot: null,
      gear: [],
    });

    // Finishing it again, because the answer got lost, changes nothing.
    await finishTrip(user.id, id, { notes: "Again", isPublic: "" });
    expect(await getTrip(user.id, id)).toMatchObject({
      notes: "Not a bite",
      isPublic: true,
    });
  });

  it("can be given the right duration when finishing late", async () => {
    const user = await newUser();
    const id = await startTrip(user.id, tripInput());
    await db
      .update(trips)
      .set({ startedAt: hoursAgo(30) })
      .where(eq(trips.id, id));
    await finishTrip(user.id, id, {
      hours: "4",
      minutes: "15",
      isPublic: "on",
    });
    expect(await minutesOf(id)).toBe(255);
  });

  it("is not shown to others until it finishes", async () => {
    const [owner, other] = [await newUser(), await newUser()];
    const id = await startTrip(owner.id, tripInput());
    const catchId = await newCatch(owner.id, { tripId: id });
    expect(await getTrip(other.id, id)).toBeNull();
    expect((await getCatch(other.id, catchId))?.trip).toBeNull();

    await finishTrip(owner.id, id, { isPublic: "on" });
    expect(await getTrip(other.id, id)).not.toBeNull();
    expect((await getCatch(other.id, catchId))?.trip).toMatchObject({ id });
  });
});

describe("a past trip", () => {
  it("stores the duration, the gear and the spot", async () => {
    const user = await newUser();
    const [spot, rod] = [await newSpot(user.id), await newGear(user.id)];
    const id = await addPastTrip(
      user.id,
      past({ spotId: spot.id, gearIds: [rod.id], modality: "spinning" }),
    );
    expect(await minutesOf(id)).toBe(210);
    expect(await getTrip(user.id, id)).toMatchObject({
      modality: "spinning",
      spot: { name: spot.name },
      gear: [{ name: rod.name }],
    });

    await updateTrip(
      user.id,
      id,
      past({ hours: "1", minutes: "", notes: "Windy" }),
    );
    expect(await minutesOf(id)).toBe(60);
    expect(await getTrip(user.id, id)).toMatchObject({
      notes: "Windy",
      gear: [],
      spot: null,
    });
  });

  it("rejects an empty duration and one that ends in the future", async () => {
    const user = await newUser();
    const message = (fields: Record<string, unknown>) =>
      addPastTrip(user.id, past(fields)).catch(
        (error) => error.issues?.[0].message ?? error.code,
      );
    expect(await message({ hours: "", minutes: "" })).toBe("durationInvalid");
    expect(await message({ hours: "11", minutes: "" })).toBe("durationInvalid");
    expect(await message({ hours: "two" })).toBe("durationInvalid");
    expect(await message({ startedAt: "" })).toBe("dateInvalid");
  });
});

describe("permissions and privacy", () => {
  it("only the owner can finish, change or delete a trip", async () => {
    const [owner, other] = [await newUser(), await newUser()];
    const id = await addPastTrip(owner.id, past());
    expect(await errorCode(updateTrip(other.id, id, past()))).toBe("notFound");
    expect(await errorCode(finishTrip(other.id, id, { isPublic: "on" }))).toBe(
      "notFound",
    );
    expect(await errorCode(deleteTrip(other.id, id))).toBe("notFound");
    expect(await getTrip(owner.id, id)).not.toBeNull();
  });

  it("nobody can use the gear or the spot of someone else", async () => {
    const [owner, other] = [await newUser(), await newUser()];
    const [spot, rod] = [
      await newSpot(owner.id, true),
      await newGear(owner.id),
    ];
    expect(
      await errorCode(addPastTrip(other.id, past({ spotId: spot.id }))),
    ).toBe("notFound");
    expect(
      await errorCode(addPastTrip(other.id, past({ gearIds: [rod.id] }))),
    ).toBe("notFound");
  });

  it("hides private trips, private spots and private catches from others", async () => {
    const [owner, other] = [await newUser(), await newUser()];
    const spot = await newSpot(owner.id);
    const hidden = await addPastTrip(owner.id, past({ isPublic: "" }));
    const shown = await addPastTrip(owner.id, past({ spotId: spot.id }));
    await newCatch(owner.id, { tripId: shown });
    await newCatch(owner.id, { tripId: shown, isPublic: "" });
    const inHidden = await newCatch(owner.id, { tripId: hidden });

    expect(await getTrip(other.id, hidden)).toBeNull();
    // A public catch of a private trip can be seen, but not where it came from.
    expect((await getCatch(other.id, inHidden))?.trip).toBeNull();

    const list = await listTrips(other.id, owner.id);
    expect(list).toMatchObject([{ id: shown, spot: "hidden", catches: 1 }]);
    expect(await listTrips(owner.id, owner.id)).toHaveLength(2);

    const sent = JSON.stringify([list, await getTrip(other.id, shown)]);
    for (const secret of [spot.id, spot.name, hidden, "41.23"])
      expect(sent).not.toContain(secret);
  });
});

it("keeps the catches when their trip is deleted", async () => {
  const user = await newUser();
  const id = await addPastTrip(user.id, past());
  const catchId = await newCatch(user.id, { tripId: id });
  await deleteTrip(user.id, id);
  expect(await getCatch(user.id, catchId)).toMatchObject({ trip: null });
});
