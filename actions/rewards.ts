"use server";

import { getTimeZone } from "next-intl/server";

import type { Belonging } from "@/data/rewards";
import type { Title } from "@/data/titles";
import { refreshMenu, run } from "@/lib/action";
import { requireUser } from "@/lib/auth";
import { openChest, takeTitle, wear } from "@/lib/rewards";

export async function openChestAction(chest: number) {
  return run(async () => {
    const user = await requireUser();
    return openChest(user.id, chest, await getTimeZone());
  });
}

export async function wearAction(item: Belonging) {
  return run(async () => {
    await wear(await requireUser(), item);
    refreshMenu();
  });
}

export async function takeTitleAction(title: Title | null) {
  return run(async () => {
    const user = await requireUser();
    await takeTitle(user.id, title, await getTimeZone());
    refreshMenu();
  });
}
