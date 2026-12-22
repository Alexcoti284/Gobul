import "server-only";

import {
  and,
  desc,
  eq,
  inArray,
  isNotNull,
  isNull,
  or,
  sql,
} from "drizzle-orm";

import { db } from "@/db";
import {
  catches,
  comments,
  follows,
  likes,
  spots,
  trips,
  users,
} from "@/db/schema";

import { catchSummary, type CatchSummary } from "./catches";
import { targetColumn, type Target } from "./social";
import { spotRef, visibleSpots } from "./visibility";

const author = {
  username: users.username,
  name: users.name,
  avatar: users.avatar,
};
const spot = { id: spots.id, name: spots.name, isPublic: spots.isPublic };

const reactions = (
  viewerId: string,
  type: Target["type"],
  id: typeof catches.id | typeof trips.id,
) => ({
  likes: db.$count(likes, eq(targetColumn(likes, type), id)),
  liked: sql<boolean>`exists (select 1 from ${likes} where ${targetColumn(likes, type)} = ${id} and ${likes.userId} = ${viewerId})`,
  comments: db.$count(comments, eq(targetColumn(comments, type), id)),
});

// What people have shared, newest first: finished public trips with their
// public catches, and public catches that do not belong to one of those.
// Nothing about a trip shows up until it is over.
export async function getFeed(
  viewerId: string,
  { onlyFollowing, limit }: { onlyFollowing: boolean; limit: number },
) {
  const followed = db
    .select({ id: follows.followeeId })
    .from(follows)
    .where(eq(follows.followerId, viewerId));
  const from = (userId: typeof catches.userId | typeof trips.userId) =>
    onlyFollowing
      ? or(eq(userId, viewerId), inArray(userId, followed))
      : undefined;

  const tripPostedAt = sql<string>`greatest(${trips.createdAt}, ${trips.endedAt})`;
  const sharedTrips = await db
    .select({
      id: trips.id,
      postedAt: tripPostedAt.mapWith(trips.createdAt),
      user: author,
      trip: {
        startedAt: trips.startedAt,
        endedAt: trips.endedAt,
        modality: trips.modality,
        notes: trips.notes,
      },
      spotId: trips.spotId,
      spot,
      ...reactions(viewerId, "trip", trips.id),
    })
    .from(trips)
    .innerJoin(users, eq(users.id, trips.userId))
    .leftJoin(spots, and(eq(spots.id, trips.spotId), visibleSpots(viewerId)))
    .where(
      and(
        eq(trips.isPublic, true),
        isNotNull(trips.endedAt),
        from(trips.userId),
      ),
    )
    .orderBy(desc(tripPostedAt), desc(trips.id))
    .limit(limit);

  const looseCatches = await db
    .select({
      id: catches.id,
      postedAt: catches.createdAt,
      user: author,
      catch: catchSummary,
      spotId: catches.spotId,
      spot,
      ...reactions(viewerId, "catch", catches.id),
    })
    .from(catches)
    .innerJoin(users, eq(users.id, catches.userId))
    .leftJoin(spots, and(eq(spots.id, catches.spotId), visibleSpots(viewerId)))
    .leftJoin(trips, eq(trips.id, catches.tripId))
    .where(
      and(
        eq(catches.isPublic, true),
        or(
          isNull(trips.id),
          and(eq(trips.isPublic, false), isNotNull(trips.endedAt)),
        ),
        from(catches.userId),
      ),
    )
    .orderBy(desc(catches.createdAt), desc(catches.id))
    .limit(limit);

  const posts = [
    ...sharedTrips.map(({ spotId, spot, ...post }) => ({
      ...post,
      type: "trip" as const,
      spot: spotRef(spotId, spot),
      catches: [] as CatchSummary[],
    })),
    ...looseCatches.map(({ spotId, spot, catch: c, ...post }) => ({
      ...post,
      type: "catch" as const,
      trip: null,
      spot: spotRef(spotId, spot),
      catches: [c] as CatchSummary[],
    })),
  ]
    .sort((a, b) => b.postedAt.getTime() - a.postedAt.getTime())
    .slice(0, limit);

  const tripIds = posts.filter(({ trip }) => trip).map(({ id }) => id);
  const caught = await db
    .select({ ...catchSummary, tripId: catches.tripId })
    .from(catches)
    .where(and(inArray(catches.tripId, tripIds), eq(catches.isPublic, true)))
    .orderBy(desc(catches.caughtAt), desc(catches.id));
  for (const { tripId, ...c } of caught) {
    posts.find(({ id }) => id === tripId)?.catches.push(c);
  }
  return posts;
}
export type Post = Awaited<ReturnType<typeof getFeed>>[number];
