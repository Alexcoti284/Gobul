import "server-only";

import { randomInt } from "node:crypto";
import { and, eq } from "drizzle-orm";

import { hats, isHat, prizes, skins, type Item } from "@/data/rewards";
import { db } from "@/db";
import { getChests } from "@/db/queries/rewards";
import { rewards, users } from "@/db/schema";

import { AppError } from "./errors";
import { itemSchema } from "./validation";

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

export async function wear(userId: string, input: unknown) {
  const item = itemSchema.parse(input);
  if (item !== hats[0] && item !== skins[0]) {
    const isOwned = await db.$count(
      rewards,
      and(eq(rewards.userId, userId), eq(rewards.item, item)),
    );
    if (!isOwned) throw new AppError("notFound");
  }
  await db
    .update(users)
    .set(isHat(item) ? { hat: item } : { skin: item })
    .where(eq(users.id, userId));
}

// What a catch has just brought: one more week, a chest (its number), both or
// nothing.
export async function newsOf(
  userId: string,
  catchId: string,
  timeZone: string,
) {
  const before = await getChests(userId, timeZone, catchId);
  const after = await getChests(userId, timeZone);
  return {
    streak: after.streak.weeks > before.streak.weeks ? after.streak : null,
    chest: after.waiting > before.waiting ? after.owned.length + 1 : 0,
  };
}
