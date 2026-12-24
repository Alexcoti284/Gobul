"use server";

import { refresh } from "next/cache";
import { getTimeZone } from "next-intl/server";

import type { Item } from "@/data/rewards";
import { run } from "@/lib/action";
import { requireUser } from "@/lib/auth";
import { openChest, wear } from "@/lib/rewards";

export async function openChestAction(chest: number) {
  return run(async () => {
    const user = await requireUser();
    return openChest(user.id, chest, await getTimeZone());
  });
}

export async function wearAction(item: Item) {
  return run(async () => {
    const user = await requireUser();
    await wear(user.id, item);
    refresh();
  });
}
