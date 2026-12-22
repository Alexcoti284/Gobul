import "server-only";

import {
  and,
  countDistinct,
  desc,
  eq,
  ilike,
  max,
  ne,
  or,
  sql,
} from "drizzle-orm";

import { db } from "@/db";
import { catches, follows, users } from "@/db/schema";

import { visibleCatches } from "./visibility";

const person = {
  id: users.id,
  username: users.username,
  name: users.name,
  avatar: users.avatar,
};

const isFollowed = (viewerId: string) =>
  sql<boolean>`exists (select 1 from ${follows} where ${follows.followerId} = ${viewerId} and ${follows.followeeId} = ${users.id})`;

const publicCatches = db.$count(
  catches,
  and(eq(catches.userId, users.id), eq(catches.isPublic, true)),
);

// What anyone can see of a profile. The email never leaves this file.
export async function getProfile(username: string) {
  const [user] = await db
    .select({
      ...person,
      bio: users.bio,
      area: users.area,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(eq(users.username, username.toLowerCase()));
  return user ?? null;
}
export type Profile = NonNullable<Awaited<ReturnType<typeof getProfile>>>;

// The numbers of a profile. Catches are only those the viewer may see.
export async function getProfileCounts(viewerId: string, userId: string) {
  const seen = and(eq(catches.userId, userId), visibleCatches(viewerId));
  const [{ species }] = await db
    .select({ species: countDistinct(catches.speciesId) })
    .from(catches)
    .where(seen);
  return {
    catches: await db.$count(catches, seen),
    species,
    followers: await db.$count(follows, eq(follows.followeeId, userId)),
    following: await db.$count(follows, eq(follows.followerId, userId)),
    isFollowed:
      (await db.$count(
        follows,
        and(eq(follows.followerId, viewerId), eq(follows.followeeId, userId)),
      )) > 0,
  };
}

export async function searchPeople(viewerId: string, query: string) {
  const pattern = `%${query.replace(/[\\%_]/g, "\\$&")}%`;
  return db
    .select({
      ...person,
      isFollowed: isFollowed(viewerId),
      catches: publicCatches,
    })
    .from(users)
    .where(
      and(
        ne(users.id, viewerId),
        or(ilike(users.username, pattern), ilike(users.name, pattern)),
      ),
    )
    .orderBy(users.name, users.id)
    .limit(30);
}
export type Person = Awaited<ReturnType<typeof searchPeople>>[number];

export async function getFollowed(viewerId: string) {
  return db
    .select({
      ...person,
      isFollowed: sql<boolean>`true`,
      catches: publicCatches,
    })
    .from(follows)
    .innerJoin(users, eq(users.id, follows.followeeId))
    .where(eq(follows.followerId, viewerId))
    .orderBy(users.name, users.id)
    .limit(200);
}

// People to discover: the latest to share a catch, among those not followed.
export async function getRecentlyActive(viewerId: string) {
  return db
    .select({
      ...person,
      isFollowed: isFollowed(viewerId),
      catches: publicCatches,
    })
    .from(users)
    .innerJoin(
      catches,
      and(eq(catches.userId, users.id), eq(catches.isPublic, true)),
    )
    .where(and(ne(users.id, viewerId), sql`not ${isFollowed(viewerId)}`))
    .groupBy(users.id)
    .orderBy(desc(max(catches.createdAt)))
    .limit(12);
}
