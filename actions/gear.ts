"use server";

import { refresh } from "next/cache";

import { run } from "@/lib/action";
import { requireUser } from "@/lib/auth";
import { deleteGear, saveGear } from "@/lib/gear";

export async function saveGearAction(id: string | null, data: FormData) {
  return run(async () => {
    const user = await requireUser();
    const saved = await saveGear(user.id, id, Object.fromEntries(data));
    refresh();
    return saved;
  });
}

export async function deleteGearAction(id: string) {
  return run(async () => {
    const user = await requireUser();
    await deleteGear(user.id, id);
    refresh();
  });
}
