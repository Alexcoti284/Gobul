"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { getTimeZone } from "next-intl/server";

import { refreshMenu, run } from "@/lib/action";
import { requireUser } from "@/lib/auth";
import { createCatch, deleteCatch, updateCatch } from "@/lib/catches";
import { flash } from "@/lib/flash";
import { newsOf } from "@/lib/rewards";

const fileIn = (value: unknown) =>
  value instanceof File && value.size > 0 ? value : null;

export async function createCatchAction(data: FormData) {
  return run(async () => {
    const user = await requireUser();
    const { photo, ...input } = Object.fromEntries(data);
    const result = await createCatch(user.id, input, fileIn(photo));
    const news = await newsOf(user.id, result.id, await getTimeZone());
    refreshMenu();
    return { ...result, ...news };
  });
}

export async function updateCatchAction(id: string, data: FormData) {
  return run(async () => {
    const user = await requireUser();
    const { photo, ...input } = Object.fromEntries(data);
    await updateCatch(
      user.id,
      id,
      input,
      photo === "remove" ? photo : (fileIn(photo) ?? undefined),
    );
    refresh();
  });
}

export async function deleteCatchAction(id: string) {
  return run(async () => {
    const user = await requireUser();
    await deleteCatch(user.id, id);
    await flash("catchDeleted");
    redirect("/bestiary");
  });
}
