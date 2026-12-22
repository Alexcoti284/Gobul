import "server-only";

import { and, asc, eq, or } from "drizzle-orm";

import { db } from "@/db";
import { catches, comments, likes, trips, users } from "@/db/schema";

import { visibleCatches, visibleTrips } from "./visibility";

// What can be liked and commented on.
export type Target = { type: "catch" | "trip"; id: string };

export const targetColumn = (
  table: typeof likes | typeof comments,
  type: Target["type"],
) => (type === "catch" ? table.catchId : table.tripId);

// Who posted it, or nothing if the viewer may not see it.
export async function findVisible(viewerId: string, { type, id }: Target) {
  const [found] =
    type === "catch"
      ? await db
          .select({ userId: catches.userId })
          .from(catches)
          .where(and(eq(catches.id, id), visibleCatches(viewerId)))
      : await db
          .select({ userId: trips.userId })
          .from(trips)
          .where(and(eq(trips.id, id), visibleTrips(viewerId)));
  return found;
}

export async function getReactions(viewerId: string, target: Target) {
  const isLiked = eq(targetColumn(likes, target.type), target.id);
  const owner = await findVisible(viewerId, target);
  const rows = await db
    .select({
      id: comments.id,
      body: comments.body,
      createdAt: comments.createdAt,
      userId: comments.userId,
      user: {
        username: users.username,
        name: users.name,
        avatar: users.avatar,
      },
    })
    .from(comments)
    .innerJoin(users, eq(users.id, comments.userId))
    .where(eq(targetColumn(comments, target.type), target.id))
    .orderBy(asc(comments.createdAt), asc(comments.id));

  return {
    likes: await db.$count(likes, isLiked),
    liked:
      (await db.$count(likes, and(isLiked, eq(likes.userId, viewerId)))) > 0,
    comments: rows.map(({ userId, ...comment }) => ({
      ...comment,
      canDelete: [userId, owner?.userId].includes(viewerId),
    })),
  };
}

// The comment, if this person may delete it: its author or whoever was
// commented on.
export async function findDeletableComment(userId: string, id: string) {
  const [found] = await db
    .select({ id: comments.id })
    .from(comments)
    .leftJoin(catches, eq(catches.id, comments.catchId))
    .leftJoin(trips, eq(trips.id, comments.tripId))
    .where(
      and(
        eq(comments.id, id),
        or(
          eq(comments.userId, userId),
          eq(catches.userId, userId),
          eq(trips.userId, userId),
        ),
      ),
    );
  return found;
}
