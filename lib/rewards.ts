import "server-only";

import { randomInt } from "node:crypto";
import { and, eq } from "drizzle-orm";

import { kindOf, prizes, type Item } from "@/data/rewards";
import { db } from "@/db";
import { getBelongings, getChests } from "@/db/queries/rewards";
import { earnedTitles, getFeats } from "@/db/queries/titles";
import { rewards, users } from "@/db/schema";

import { AppError } from "./errors";
import { deletePhoto } from "./photos";
import { itemSchema, titleSchema } from "./validation";

const itemIn = async (userId: string, chest: number) => {
  const [opened] = await db
    .select({ item: rewards.item })
    .from(rewards)
    .where(and(eq(rewards.userId, userId), eq(rewards.chest, chest)));
  return opened?.item;
};

// The page says which chest it opens, so asking twice, because the answer got
// lost on the way, gives the same prize again.
export async function openChest(
  userId: string,
  chest: number,
  timeZone: string,
): Promise<Item> {
  const already = await itemIn(userId, chest);
  if (already) return already;

  const { owned, waiting } = await getChests(userId, timeZone);
  if (waiting === 0 || chest !== owned.length + 1) {
    throw new AppError("noChest");
  }
  const left = prizes.filter((item) => !owned.includes(item));
  await db
    .insert(rewards)
    .values({ userId, chest, item: left[randomInt(left.length)] })
    .onConflictDoNothing();
  // Two requests at once: whichever came first decides.
  return (await itemIn(userId, chest))!;
}

export async function wear(
  user: { id: string; avatar: string | null },
  input: unknown,
) {
  const item = itemSchema.parse(input);
  if (!(await getBelongings(user.id)).includes(item))
    throw new AppError("notFound");
  const kind = kindOf(item);
  await db
    .update(users)
    .set({ [kind]: item })
    .where(eq(users.id, user.id));
  if (kind === "avatar") await deletePhoto(user.avatar);
}

export async function takeTitle(
  userId: string,
  input: unknown,
  timeZone: string,
) {
  const title = titleSchema.parse(input);
  if (title && !earnedTitles(await getFeats(userId, timeZone)).includes(title))
    throw new AppError("notFound");
  await db.update(users).set({ title }).where(eq(users.id, userId));
}

// What a catch has just brought: one more week, a chest (its number), titles or
// nothing.
export async function newsOf(
  userId: string,
  catchId: string,
  timeZone: string,
) {
  const before = await getChests(userId, timeZone, catchId);
  const after = await getChests(userId, timeZone);
  const had = earnedTitles(await getFeats(userId, timeZone, catchId));
  const has = earnedTitles(await getFeats(userId, timeZone));
  return {
    streak: after.streak.weeks > before.streak.weeks ? after.streak : null,
    chest: after.waiting > before.waiting ? after.owned.length + 1 : 0,
    titles: has.filter((title) => !had.includes(title)),
  };
}
