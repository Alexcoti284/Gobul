import "server-only";

import { and, eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import {
  findDeletableComment,
  findVisible,
  targetColumn,
} from "@/db/queries/social";
import { comments, follows, likes, users } from "@/db/schema";

import { AppError } from "./errors";
import { isOverLimit } from "./rate-limit";
import { commentSchema, targetSchema } from "./validation";

async function requireVisible(userId: string, input: unknown) {
  const target = targetSchema.parse(input);
  if (!(await findVisible(userId, target))) throw new AppError("notFound");
  return {
    ...target,
    columns:
      target.type === "catch" ? { catchId: target.id } : { tripId: target.id },
  };
}

// Says how it must end up instead of toggling, so a repeated tap is harmless.
export async function setLike(userId: string, input: unknown, liked: boolean) {
  const { type, id, columns } = await requireVisible(userId, input);
  if (liked) {
    await db
      .insert(likes)
      .values({ userId, ...columns })
      .onConflictDoNothing();
  } else {
    await db
      .delete(likes)
      .where(and(eq(likes.userId, userId), eq(targetColumn(likes, type), id)));
  }
}

export async function addComment(
  userId: string,
  target: unknown,
  input: unknown,
) {
  const { columns } = await requireVisible(userId, target);
  const { body } = commentSchema.parse(input);
  if (await isOverLimit(`comment:${userId}`, 30, 10)) {
    throw new AppError("tooManyAttempts");
  }
  const [comment] = await db
    .insert(comments)
    .values({ userId, body, ...columns })
    .returning({ id: comments.id });
  return comment.id;
}

export async function deleteComment(userId: string, id: string) {
  const comment = await findDeletableComment(
    userId,
    z.guid("notFound").parse(id),
  );
  if (!comment) throw new AppError("notFound");
  await db.delete(comments).where(eq(comments.id, comment.id));
}

export async function setFollow(
  followerId: string,
  username: string,
  following: boolean,
) {
  const [person] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.username, username));
  if (!person || person.id === followerId) throw new AppError("notFound");

  const pair = { followerId, followeeId: person.id };
  if (following) {
    await db.insert(follows).values(pair).onConflictDoNothing();
  } else {
    await db
      .delete(follows)
      .where(
        and(
          eq(follows.followerId, pair.followerId),
          eq(follows.followeeId, pair.followeeId),
        ),
      );
  }
}
