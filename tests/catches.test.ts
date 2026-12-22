import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { ZodError } from "zod";

import { db } from "@/db";
import { getCatch } from "@/db/queries/catches";
import { canSeePhoto } from "@/db/queries/photos";
import { catches } from "@/db/schema";
import { createCatch, deleteCatch, updateCatch } from "@/lib/catches";
import { readPhoto } from "@/lib/photos";
import { isOverLimit } from "@/lib/rate-limit";
import { addPastTrip } from "@/lib/trips";

import {
  catchInput,
  errorCode,
  hoursAgo,
  newCatch,
  newSpot,
  newUser,
  photoWithGps,
  tripInput,
} from "./helpers";

const find = async (id: string) =>
  (await db.select().from(catches).where(eq(catches.id, id)))[0];

const fieldErrors = (promise: Promise<unknown>) =>
  promise.then(
    () => null,
    (error: unknown) =>
      error instanceof ZodError
        ? Object.fromEntries(
            error.issues.map(({ path, message }) => [path[0], message]),
          )
        : error,
  );

describe("a catch with missing data", () => {
  it("needs only the species and the date, and stores the rest as null", async () => {
    const user = await newUser();
    expect(await find(await newCatch(user.id))).toMatchObject({
      speciesId: "dicentrarchus-labrax",
      lengthMm: null,
      lengthSource: null,
      weightG: null,
      bait: null,
      spotId: null,
      tripId: null,
      released: null,
      photo: null,
    });
    expect(
      await fieldErrors(
        createCatch(user.id, catchInput({ speciesId: "", caughtAt: "" }), null),
      ),
    ).toEqual({ speciesId: "speciesRequired", caughtAt: "dateInvalid" });
  });

  it("never stores a zero, not even writing straight to the database", async () => {
    const user = await newUser();
    expect(
      await fieldErrors(
        createCatch(user.id, catchInput({ length: "0", weight: "0,0" }), null),
      ),
    ).toEqual({ length: "lengthInvalid", weight: "weightInvalid" });

    const id = await newCatch(user.id);
    const set = (values: object) =>
      db.update(catches).set(values).where(eq(catches.id, id));
    await expect(set({ weightG: 0 })).rejects.toThrow();
    await expect(
      set({ lengthMm: 0, lengthSource: "manual" }),
    ).rejects.toThrow();
  });

  it("can be completed later without touching the other fields", async () => {
    const user = await newUser();
    const id = await newCatch(user.id, { length: "42,5", bait: "Sardine" });

    await updateCatch(user.id, id, { weight: "1.25" });
    expect(await find(id)).toMatchObject({
      weightG: 1250,
      lengthMm: 425,
      bait: "Sardine",
      released: null,
      isPublic: true,
    });

    // And emptied again: back to "not logged".
    await updateCatch(user.id, id, { length: " " });
    expect(await find(id)).toMatchObject({
      lengthMm: null,
      lengthSource: null,
      weightG: 1250,
    });
  });
});

describe("measurements", () => {
  it.each([
    ["32,5", 325],
    ["32.5", 325],
    [" 7 ", 70],
    ["0,1", 1],
  ])("reads %j cm as %i mm", async (length, lengthMm) => {
    const user = await newUser();
    expect((await find(await newCatch(user.id, { length }))).lengthMm).toBe(
      lengthMm,
    );
  });

  it.each(["abc", "-3", "1e3", "12 cm", "1,2,3", "501", "0,01"])(
    "rejects %j as a length",
    async (length) => {
      const user = await newUser();
      expect(
        await fieldErrors(createCatch(user.id, catchInput({ length }), null)),
      ).toEqual({
        length: "lengthInvalid",
      });
    },
  );

  it("remembers if the length was estimated from a photo", async () => {
    const user = await newUser();
    const id = await newCatch(user.id, { length: "40", lengthSource: "photo" });
    expect((await find(id)).lengthSource).toBe("photo");

    await updateCatch(user.id, id, { length: "40" });
    expect((await find(id)).lengthSource).toBe("photo");
    await updateCatch(user.id, id, { length: "41" });
    expect((await find(id)).lengthSource).toBe("manual");
  });
});

describe("saving a catch", () => {
  it("tells whether it is a new species or a record, ignoring what was not logged", async () => {
    const user = await newUser();
    const save = (fields: Record<string, string>) =>
      createCatch(user.id, catchInput(fields), null);

    expect(await save({})).toMatchObject({
      count: 1,
      species: 1,
      lengthRecord: false,
      weightRecord: false,
    });
    // The first length is not a record: there was nothing to beat.
    expect(await save({ length: "30" })).toMatchObject({
      count: 2,
      lengthRecord: false,
    });
    expect(await save({ length: "31", weight: "0,4" })).toMatchObject({
      lengthRecord: true,
      weightRecord: false,
    });
    expect(await save({ length: "31", weight: "0,5" })).toMatchObject({
      lengthRecord: false,
      weightRecord: true,
    });
    expect(await save({ speciesId: "sparus-aurata" })).toMatchObject({
      count: 1,
      species: 2,
    });
  });

  it("saves once a catch that is sent twice", async () => {
    const [user, other] = [await newUser(), await newUser()];
    const input = catchInput({ length: "30" });
    const first = await createCatch(user.id, input, null);
    expect(await createCatch(user.id, input, null)).toEqual(first);
    expect(await db.$count(catches, eq(catches.userId, user.id))).toBe(1);
    expect(await errorCode(createCatch(other.id, input, null))).toBe(
      "notFound",
    );
  });

  it("does not accept dates in the future", async () => {
    const user = await newUser();
    expect(
      await fieldErrors(
        createCatch(
          user.id,
          catchInput({ caughtAt: hoursAgo(-2).toISOString() }),
          null,
        ),
      ),
    ).toEqual({ caughtAt: "dateInvalid" });
  });
});

describe("permissions", () => {
  it("only the owner can change or delete a catch", async () => {
    const [owner, other] = [await newUser(), await newUser()];
    const id = await newCatch(owner.id);
    expect(await errorCode(updateCatch(other.id, id, { weight: "9" }))).toBe(
      "notFound",
    );
    expect(await errorCode(deleteCatch(other.id, id))).toBe("notFound");
    expect((await find(id)).weightG).toBeNull();
    await deleteCatch(owner.id, id);
    expect(await find(id)).toBeUndefined();
  });

  it("nobody can use a spot or a trip of someone else", async () => {
    const [owner, other] = [await newUser(), await newUser()];
    const spot = await newSpot(owner.id, true);
    const tripId = await addPastTrip(
      owner.id,
      tripInput({
        startedAt: hoursAgo(5).toISOString(),
        hours: "2",
        minutes: "",
      }),
    );
    const foreign: Record<string, string>[] = [{ spotId: spot.id }, { tripId }];
    for (const fields of foreign) {
      expect(
        await errorCode(createCatch(other.id, catchInput(fields), null)),
      ).toBe("notFound");
    }
    const id = await newCatch(other.id);
    expect(
      await errorCode(updateCatch(other.id, id, { spotId: spot.id })),
    ).toBe("notFound");
  });
});

describe("privacy", () => {
  it("hides a private catch and its photo from everyone else", async () => {
    const [owner, other] = [await newUser(), await newUser()];
    const { id } = await createCatch(
      owner.id,
      catchInput({ isPublic: "" }),
      await photoWithGps(),
    );
    const { photo } = await find(id);

    expect(await getCatch(other.id, id)).toBeNull();
    expect(await canSeePhoto(other.id, photo!)).toBe(false);
    expect(await getCatch(owner.id, id)).not.toBeNull();
    expect(await canSeePhoto(owner.id, photo!)).toBe(true);

    await updateCatch(owner.id, id, { isPublic: "on" });
    expect(await getCatch(other.id, id)).not.toBeNull();
    expect(await canSeePhoto(other.id, photo!)).toBe(true);
  });

  it("shows that there is a private spot, but nothing about it", async () => {
    const [owner, other] = [await newUser(), await newUser()];
    const spot = await newSpot(owner.id);
    const id = await newCatch(owner.id, { spotId: spot.id });

    const seen = await getCatch(other.id, id);
    expect(seen?.spot).toBe("hidden");
    const sent = JSON.stringify(seen);
    for (const secret of [spot.id, spot.name, spot.notes!, "41.23", "1.98"]) {
      expect(sent).not.toContain(secret);
    }
    expect((await getCatch(owner.id, id))?.spot).toMatchObject({
      name: spot.name,
    });
  });
});

it("accepts a limited number of photos per hour from each angler", async () => {
  const [busy, other] = [await newUser(), await newUser()];
  const photo = await photoWithGps();
  for (let i = 0; i < 60; i++) await isOverLimit(`photo:${busy.id}`, 60, 60);

  expect(await errorCode(createCatch(busy.id, catchInput(), photo))).toBe(
    "tooManyPhotos",
  );
  expect(await errorCode(createCatch(busy.id, catchInput(), null))).toBe(null);
  expect(await errorCode(createCatch(other.id, catchInput(), photo))).toBe(
    null,
  );
});

it("deletes the photo when it is replaced, removed or the catch goes", async () => {
  const user = await newUser();
  const { id } = await createCatch(user.id, catchInput(), await photoWithGps());
  const { photo: first } = await find(id);
  await updateCatch(user.id, id, {}, await photoWithGps());
  const { photo: second } = await find(id);

  await expect(readPhoto(first!, "large")).rejects.toThrow();
  await expect(readPhoto(second!, "small")).resolves.toBeDefined();
  await deleteCatch(user.id, id);
  await expect(readPhoto(second!, "small")).rejects.toThrow();
});
