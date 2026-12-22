import { expect, it } from "vitest";

import { getFeed } from "@/db/queries/feed";
import { addComment, setFollow, setLike } from "@/lib/social";
import { addPastTrip, finishTrip, startTrip } from "@/lib/trips";

import { hoursAgo, newCatch, newSpot, newUser, tripInput } from "./helpers";

// Someone who posts, and someone who follows them and reads.
async function setup() {
  const [author, reader] = [await newUser(), await newUser()];
  await setFollow(reader.id, author.username, true);
  return {
    author,
    reader,
    feed: (viewerId = reader.id) =>
      getFeed(viewerId, { onlyFollowing: true, limit: 20 }),
  };
}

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

it("shows a public trip together with its public catches", async () => {
  const { author, feed } = await setup();
  const tripId = await pastTrip(author.id, { notes: "Calm sea" });
  const shown = await newCatch(author.id, { tripId });
  await newCatch(author.id, { tripId, isPublic: "" });
  const loose = await newCatch(author.id);

  expect(await feed()).toMatchObject([
    { type: "catch", id: loose, trip: null, catches: [{ id: loose }] },
    {
      type: "trip",
      id: tripId,
      user: { username: author.username },
      trip: { notes: "Calm sea" },
      catches: [{ id: shown }],
    },
  ]);
});

it("leaves out whatever is private", async () => {
  const { author, feed } = await setup();
  await newCatch(author.id, { isPublic: "" });
  const tripId = await pastTrip(author.id, { isPublic: "", notes: "Secret" });
  await newCatch(author.id, { tripId, isPublic: "" });
  expect(await feed()).toEqual([]);

  // A public catch of a private trip is shared, without a word on the trip.
  const shared = await newCatch(author.id, { tripId });
  const posts = await feed();
  expect(posts).toMatchObject([{ type: "catch", id: shared, trip: null }]);
  expect(JSON.stringify(posts)).not.toContain(tripId);
  expect(JSON.stringify(posts)).not.toContain("Secret");
});

it("says nothing about a trip until it is over", async () => {
  const { author, feed } = await setup();
  const tripId = await startTrip(author.id, tripInput());
  const caught = await newCatch(author.id, { tripId });
  expect(await feed()).toEqual([]);

  await finishTrip(author.id, tripId, { isPublic: "on" });
  expect(await feed()).toMatchObject([
    { type: "trip", id: tripId, catches: [{ id: caught }] },
  ]);
});

it("never says which private spot it was", async () => {
  const { author, feed } = await setup();
  const [secret, known] = [
    await newSpot(author.id),
    await newSpot(author.id, true),
  ];
  await newCatch(author.id, { spotId: secret.id });
  await pastTrip(author.id, { spotId: secret.id });

  const seen = await feed();
  expect(seen.map(({ spot }) => spot)).toEqual(["hidden", "hidden"]);
  const text = JSON.stringify(seen);
  for (const detail of [secret.id, secret.name, secret.lat, secret.notes!]) {
    expect(text).not.toContain(String(detail));
  }
  // Its owner does see it, and everyone sees a public one.
  expect((await feed(author.id))[0].spot).toMatchObject({ id: secret.id });
  await newCatch(author.id, { spotId: known.id });
  expect((await feed())[0].spot).toMatchObject({ name: known.name });
});

it("brings you and the people you follow, or everyone", async () => {
  const { author, reader, feed } = await setup();
  const stranger = await newUser();
  const mine = await newCatch(reader.id);
  const followed = await newCatch(author.id);
  const other = await newCatch(stranger.id);

  expect((await feed()).map(({ id }) => id)).toEqual([followed, mine]);
  const everyone = await getFeed(reader.id, {
    onlyFollowing: false,
    limit: 500,
  });
  expect(everyone.map(({ id }) => id)).toEqual(
    expect.arrayContaining([other, followed, mine]),
  );
});

it("counts likes and comments, and stops at the limit", async () => {
  const { author, reader, feed } = await setup();
  const target = { type: "catch", id: await newCatch(author.id) };
  await setLike(reader.id, target, true);
  await addComment(author.id, target, { body: "Thanks" });
  await addComment(reader.id, target, { body: "Well done" });
  expect(await feed()).toMatchObject([{ likes: 1, liked: true, comments: 2 }]);
  expect(await feed(author.id)).toMatchObject([{ likes: 1, liked: false }]);

  const latest = await pastTrip(author.id);
  expect(
    await getFeed(reader.id, { onlyFollowing: true, limit: 1 }),
  ).toMatchObject([{ id: latest, likes: 0, liked: false, comments: 0 }]);
});
