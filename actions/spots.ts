"use server";

import { refresh } from "next/cache";

import { run } from "@/lib/action";
import { requireUser } from "@/lib/auth";
import { deleteSpot, saveSpot } from "@/lib/spots";

export async function saveSpotAction(id: string | null, data: FormData) {
  return run(async () => {
    const user = await requireUser();
    const saved = await saveSpot(user.id, id, Object.fromEntries(data));
    refresh();
    return saved;
  });
}

export async function deleteSpotAction(id: string) {
  return run(async () => {
    const user = await requireUser();
    await deleteSpot(user.id, id);
    refresh();
  });
}
