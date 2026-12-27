// Adds fictional anglers with a year of activity, and a demo account to look
// around with. Running it again starts them over; nobody else is touched.
import { randomUUID } from "node:crypto";
import { and, eq, inArray, isNotNull, like, notLike } from "drizzle-orm";

import { defaultTimeZone } from "@/config/site";
import { speciesIds } from "@/data/catalog";
import { prizes } from "@/data/rewards";
import { db, pool } from "@/db";
import { earnedTitles, getFeats } from "@/db/queries/titles";
import {
  catches,
  comments,
  follows,
  gear,
  likes,
  rewards,
  spots,
  tripGear,
  trips,
  users,
} from "@/db/schema";
import { hashPassword } from "@/lib/password";
import { deletePhoto } from "@/lib/photos";

import {
  anglers,
  comfort,
  demo,
  praise,
  sizes,
  stillInside,
} from "./seed/anglers";

const inProduction = process.env.NODE_ENV === "production";
if (inProduction && !process.argv.includes("--demo")) {
  console.error(
    "This adds fictional anglers. If you want them in production, run it with --demo.",
  );
  process.exit(1);
}
// With no password given, production gets one that nobody can guess.
const password =
  process.env.DEMO_PASSWORD || (inProduction ? randomUUID() : "demo-demo");

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
const now = Date.now();
const usernames = anglers.map(({ username }) => username);
const emailOf = (username: string) => `${username}@example.com`;

// The same numbers every time, so the demo always looks alike.
function randomFrom(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}
type Random = ReturnType<typeof randomFrom>;
const pick = <T>(random: Random, list: readonly T[]) =>
  list[Math.floor(random() * list.length)];

async function removeOldDemo() {
  const isDemo = and(
    inArray(users.username, usernames),
    like(users.email, "%@example.com"),
  );
  const taken = await db
    .select({ username: users.username })
    .from(users)
    .where(
      and(
        inArray(users.username, usernames),
        notLike(users.email, "%@example.com"),
      ),
    );
  if (taken.length > 0) {
    const names = taken.map(({ username }) => username).join(", ");
    throw new Error(`Real accounts already use these usernames: ${names}`);
  }

  const old = await db
    .select({ id: users.id, avatar: users.avatar })
    .from(users)
    .where(isDemo);
  const ids = old.map(({ id }) => id);
  const photos = await db
    .select({ id: catches.photo })
    .from(catches)
    .where(and(inArray(catches.userId, ids), isNotNull(catches.photo)));
  await db.delete(users).where(inArray(users.id, ids));
  for (const id of [
    ...old.map(({ avatar }) => avatar),
    ...photos.map((photo) => photo.id),
  ]) {
    await deletePhoto(id);
  }
}

type Post = {
  target: { catchId: string } | { tripId: string };
  userId: string;
  createdAt: Date;
  isBlank: boolean;
};

async function addAngler(
  angler: (typeof anglers)[number],
  random: Random,
  passwordHash: string,
) {
  const isDemo = angler === demo;
  const chance = (probability: number) => random() < probability;
  const between = (min: number, max: number) => min + random() * (max - min);

  const [{ id: userId }] = await db
    .insert(users)
    .values({
      username: angler.username,
      name: angler.name,
      email: emailOf(angler.username),
      passwordHash,
      locale: angler.locale,
      area: angler.area,
      bio: angler.bio,
      ...angler.look,
      title: null, // until it is earned, at the end
      createdAt: new Date(now - 430 * DAY),
    })
    .returning();

  const spotIds = new Map(
    (
      await db
        .insert(spots)
        .values(angler.spots.map((spot) => ({ ...spot, userId })))
        .returning()
    ).map(({ name, id }) => [name, id]),
  );
  const gearIds = new Map(
    (
      await db
        .insert(gear)
        .values(angler.gear.map((item) => ({ ...item, userId })))
        .returning()
    ).map(({ name, id }) => [name, id]),
  );

  const newTrips: (typeof trips.$inferInsert & { id: string })[] = [];
  const newTripGear: (typeof tripGear.$inferInsert)[] = [];
  const newCatches: (typeof catches.$inferInsert)[] = [];
  const posts: Post[] = [];
  const notes = new Map(angler.plans.map((plan) => [plan, [...plan.notes]]));
  const blankNotes = [...angler.blankNotes];
  // The demo account has the whole bestiary, to have a look at it.
  const missing = new Set(isDemo ? speciesIds : []);
  let outing = 0;

  for (
    let daysAgo = between(0.5, angler.daysBetween);
    daysAgo < 420;
    daysAgo += angler.daysBetween * between(0.5, 1.5)
  ) {
    const plan = angler.plans[outing++ % angler.plans.length];
    const startedAt = new Date(now - daysAgo * DAY);
    startedAt.setUTCHours(plan.startHour - 1, random() * 60, 0, 0);
    const minutes = plan.hours * 60 * between(0.7, 1.3);
    const endedAt = new Date(startedAt.getTime() + minutes * MINUTE);
    if (endedAt.getTime() > now) continue;

    const amount = Math.max(
      Math.floor(random() * (plan.mostCatches + 1)),
      Math.min(3, plan.species.filter((id) => missing.has(id)).length),
    );
    const isLoose = amount > 0 && chance(0.12);
    const savedAt = new Date(
      Math.min(now, endedAt.getTime() + between(3, 40) * MINUTE),
    );
    const isPublic = chance(isDemo ? 0.85 : 0.95);
    const spotId = plan.spot && spotIds.get(plan.spot);
    const tripId = isLoose ? null : randomUUID();

    if (tripId) {
      const lines = amount > 0 ? notes.get(plan)! : blankNotes;
      newTrips.push({
        id: tripId,
        userId,
        startedAt,
        endedAt,
        spotId,
        modality: plan.modality,
        notes: lines.shift(),
        isPublic,
        createdAt: startedAt,
      });
      for (const name of plan.gear) {
        newTripGear.push({ tripId, gearId: gearIds.get(name)! });
      }
      if (isPublic) {
        posts.push({
          target: { tripId },
          userId,
          createdAt: endedAt,
          isBlank: amount === 0,
        });
      }
    }

    for (let i = 0; i < amount; i++) {
      const id = randomUUID();
      const speciesId =
        plan.species.find((id) => missing.delete(id)) ??
        pick(random, plan.species);
      const [min, max, factor] = sizes[speciesId] ?? [0, 0, null];
      const cm = Math.round(2 * (min + (max - min) * random() ** 1.6)) / 2;
      const grams = factor
        ? ((factor * cm ** 3) / 100) * between(0.9, 1.1)
        : between(400, 1800);
      const isMeasured = max > 0 && chance(0.85);
      const caughtAt = new Date(
        startedAt.getTime() + minutes * MINUTE * between(0.05, 0.95),
      );
      newCatches.push({
        id,
        userId,
        tripId,
        speciesId,
        caughtAt,
        lengthMm: isMeasured ? cm * 10 : null,
        lengthSource: isMeasured ? (chance(0.2) ? "photo" : "manual") : null,
        weightG: chance(0.6) ? Math.max(10, Math.round(grams / 10) * 10) : null,
        bait: chance(0.8) ? pick(random, plan.baits) : null,
        spotId: isLoose ? spotId : null, // in a trip, its spot counts
        released: chance(0.85) ? chance(0.75) : null,
        isPublic: isPublic && chance(0.95),
        createdAt: isLoose ? savedAt : caughtAt,
      });
      if (isLoose && newCatches.at(-1)!.isPublic) {
        posts.push({
          target: { catchId: id },
          userId,
          createdAt: savedAt,
          isBlank: false,
        });
      }
    }
  }

  await db.insert(trips).values(newTrips);
  await db.insert(tripGear).values(newTripGear);
  await db.insert(catches).values(newCatches);
  const found = prizes.filter((item) =>
    isDemo
      ? !stillInside.includes(item)
      : Object.values(angler.look).includes(item),
  );
  await db
    .insert(rewards)
    .values(found.map((item, i) => ({ userId, chest: i + 1, item })));
  const { title } = angler.look;
  if (
    title &&
    earnedTitles(await getFeats(userId, defaultTimeZone)).includes(title)
  ) {
    await db.update(users).set({ title }).where(eq(users.id, userId));
  }
  return { angler, userId, posts };
}

await removeOldDemo();
const demoHash = await hashPassword(password);
const lockedHash = await hashPassword(randomUUID());
const added: Awaited<ReturnType<typeof addAngler>>[] = [];
for (const [i, angler] of anglers.entries()) {
  added.push(
    await addAngler(
      angler,
      randomFrom(i + 1),
      angler === demo ? demoHash : lockedHash,
    ),
  );
}

// The demo account follows some people and still has others to discover.
const random = randomFrom(99);
const [demoUser, ...others] = added.map(({ userId }) => userId);
await db
  .insert(follows)
  .values([
    ...others
      .slice(0, 4)
      .map((id) => ({ followerId: demoUser, followeeId: id })),
    ...others.map((id) => ({ followerId: id, followeeId: demoUser })),
    ...others.flatMap((from) =>
      others
        .filter((to) => to !== from && random() < 0.5)
        .map((to) => ({ followerId: from, followeeId: to })),
    ),
  ]);

for (const post of added.flatMap(({ posts }) => posts)) {
  if (now - post.createdAt.getTime() > 60 * DAY) continue;
  const later = () =>
    new Date(Math.min(now, post.createdAt.getTime() + (0.02 + random()) * DAY));
  const readers = added.filter(({ userId }) => userId !== post.userId);
  const fans = readers.filter(() => random() < 0.45);
  if (fans.length > 0) {
    await db.insert(likes).values(
      fans.map(({ userId }) => ({
        ...post.target,
        userId,
        createdAt: later(),
      })),
    );
  }

  const said = new Set<string>();
  for (const { angler, userId } of readers) {
    if (angler === demo || random() > 0.2) continue;
    const words = (post.isBlank ? comfort : praise)[angler.locale];
    const body = pick(random, words);
    if (said.has(body)) continue;
    said.add(body);
    await db
      .insert(comments)
      .values({ ...post.target, userId, body, createdAt: later() });
  }
}

await pool.end();
console.log(
  `Added ${anglers.length} fictional anglers. Demo account: ${emailOf(demo.username)} / ${password}`,
);
