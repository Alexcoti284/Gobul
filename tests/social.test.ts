import { describe, expect, it } from "vitest";

import { getReactions } from "@/db/queries/social";
import {
  getFirstSteps,
  getFollowed,
  getProfile,
  getProfileCounts,
  searchPeople,
} from "@/db/queries/users";
import { updateCatch } from "@/lib/catches";
import { addComment, deleteComment, setFollow, setLike } from "@/lib/social";
import { addPastTrip, startTrip } from "@/lib/trips";

import {
  errorCode,
  hoursAgo,
  newCatch,
  newSpot,
  newUser,
  random,
  tripInput,
} from "./helpers";

const pastTrip = (userId: string, fields: Record<string, unknown> = {}) =>
  addPastTrip(
    userId,
    tripInput({
      startedAt: hoursAgo(5).toISOString(),
      hours: "2",
      minutes: "0",
      ...fields,
    }),
  );

describe("likes and comments", () => {
  it("counts a like once, however many times it is sent", async () => {
    const [owner, fan] = [await newUser(), await newUser()];
    for (const target of [
      { type: "catch" as const, id: await newCatch(owner.id) },
      { type: "trip" as const, id: await pastTrip(owner.id) },
    ]) {
      await setLike(fan.id, target, true);
      await setLike(fan.id, target, true);
      expect(await getReactions(fan.id, target)).toMatchObject({
        likes: 1,
        liked: true,
      });
      expect(await getReactions(owner.id, target)).toMatchObject({
        likes: 1,
        liked: false,
      });

      await setLike(fan.id, target, false);
      await setLike(fan.id, target, false);
      expect(await getReactions(fan.id, target)).toMatchObject({
        likes: 0,
        liked: false,
      });
    }
  });

  it("does not reach what the other person keeps private", async () => {
    const [owner, other] = [await newUser(), await newUser()];
    const hidden = [
      { type: "catch", id: await newCatch(owner.id, { isPublic: "" }) },
      { type: "trip", id: await pastTrip(owner.id, { isPublic: "" }) },
      { type: "trip", id: await startTrip(owner.id, tripInput()) }, // going on
      { type: "trip", id: crypto.randomUUID() },
    ];
    for (const target of hidden) {
      expect(await errorCode(setLike(other.id, target, true))).toBe("notFound");
      expect(
        await errorCode(addComment(other.id, target, { body: "Hi" })),
      ).toBe("notFound");
    }
    await expect(
      setLike(other.id, { type: "user", id: owner.id }, true),
    ).rejects.toThrow("notFound");
  });

  it("asks for some text, and not too much", async () => {
    const user = await newUser();
    const target = { type: "catch", id: await newCatch(user.id) };
    await expect(addComment(user.id, target, { body: "  " })).rejects.toThrow(
      "required",
    );
    await expect(
      addComment(user.id, target, { body: "a".repeat(501) }),
    ).rejects.toThrow("tooLong");
  });

  it("lets a comment be deleted by its author and by who got it", async () => {
    const [owner, author, other] = [
      await newUser(),
      await newUser(),
      await newUser(),
    ];
    for (const target of [
      { type: "catch" as const, id: await newCatch(owner.id) },
      { type: "trip" as const, id: await pastTrip(owner.id) },
    ]) {
      const first = await addComment(author.id, target, { body: "Nice one" });
      const second = await addComment(author.id, target, { body: "Again!" });
      const seenBy = async (id: string) =>
        (await getReactions(id, target)).comments.map((c) => [
          c.body,
          c.canDelete,
        ]);

      expect(await seenBy(other.id)).toEqual([
        ["Nice one", false],
        ["Again!", false],
      ]);
      expect(await errorCode(deleteComment(other.id, first))).toBe("notFound");

      await deleteComment(author.id, first);
      expect(await seenBy(owner.id)).toEqual([["Again!", true]]);
      await deleteComment(owner.id, second);
      expect(await seenBy(owner.id)).toEqual([]);
    }
  });

  it("still lets authors delete a comment on something made private", async () => {
    const [owner, author] = [await newUser(), await newUser()];
    const id = await newCatch(owner.id);
    const target = { type: "catch" as const, id };
    const comment = await addComment(author.id, target, { body: "Wow" });
    await updateCatch(owner.id, id, { isPublic: "" });
    await deleteComment(author.id, comment);
    expect((await getReactions(owner.id, target)).comments).toEqual([]);
  });
});

describe("people", () => {
  it("follows and unfollows, but never yourself or a stranger", async () => {
    const [ana, joan] = [await newUser(), await newUser()];
    await setFollow(ana.id, joan.username, true);
    await setFollow(ana.id, joan.username, true);
    expect(await getProfileCounts(ana.id, joan.id)).toMatchObject({
      followers: 1,
      following: 0,
      isFollowed: true,
    });
    expect(await getFollowed(ana.id)).toMatchObject([{ id: joan.id }]);
    expect(await getFollowed(joan.id)).toEqual([]);

    await setFollow(ana.id, joan.username, false);
    expect(await getProfileCounts(ana.id, joan.id)).toMatchObject({
      followers: 0,
      isFollowed: false,
    });

    expect(await errorCode(setFollow(ana.id, ana.username, true))).toBe(
      "notFound",
    );
    expect(await errorCode(setFollow(ana.id, `no_${random()}`, true))).toBe(
      "notFound",
    );
  });

  it("counts only public catches on someone else's profile", async () => {
    const [owner, other] = [await newUser(), await newUser()];
    await newCatch(owner.id);
    await newCatch(owner.id, { isPublic: "" });
    await newCatch(owner.id, { speciesId: "sparus-aurata", isPublic: "" });

    expect(await getProfileCounts(other.id, owner.id)).toMatchObject({
      catches: 1,
      species: 1,
    });
    expect(await getProfileCounts(owner.id, owner.id)).toMatchObject({
      catches: 3,
      species: 2,
    });
    expect(await searchPeople(other.id, owner.username)).toMatchObject([
      { catches: 1 },
    ]);
  });

  it("never gives the email or the password hash away", async () => {
    const [owner, other] = [await newUser(), await newUser()];
    const seen = JSON.stringify([
      await getProfile(owner.username),
      await searchPeople(other.id, owner.username),
    ]);
    expect(seen).toContain(owner.username);
    expect(seen).not.toContain(owner.email);
    expect(seen).not.toContain(owner.passwordHash);
    expect(await searchPeople(other.id, owner.email)).toEqual([]);
  });

  it("treats % and _ as text when searching", async () => {
    const [owner, other] = [await newUser(), await newUser()];
    expect(await searchPeople(other.id, `${owner.username}%`)).toEqual([]);
    expect(
      await searchPeople(other.id, owner.username.replace("user_", "user%")),
    ).toEqual([]);
    expect(
      await searchPeople(other.id, owner.username.toUpperCase()),
    ).toMatchObject([{ id: owner.id }]);
  });
});

it("knows which first steps someone has taken, private or not", async () => {
  const [ana, joan] = [await newUser(), await newUser()];
  await newCatch(joan.id);
  expect(await getFirstSteps(ana.id)).toEqual({
    catch: false,
    spot: false,
    follow: false,
  });

  await newCatch(ana.id, { isPublic: "" });
  await newSpot(ana.id);
  await setFollow(ana.id, joan.username, true);
  expect(await getFirstSteps(ana.id)).toEqual({
    catch: true,
    spot: true,
    follow: true,
  });
});
