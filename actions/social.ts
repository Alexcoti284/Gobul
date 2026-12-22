"use server";

import { refresh } from "next/cache";

import type { Target } from "@/db/queries/social";
import { run } from "@/lib/action";
import { requireUser } from "@/lib/auth";
import { addComment, deleteComment, setFollow, setLike } from "@/lib/social";

// The button already shows the new state, so there is nothing to refresh.
export async function setLikeAction(target: Target, liked: boolean) {
  return run(async () => {
    const user = await requireUser();
    await setLike(user.id, target, liked);
  });
}

export async function addCommentAction(target: Target, data: FormData) {
  return run(async () => {
    const user = await requireUser();
    await addComment(user.id, target, Object.fromEntries(data));
    refresh();
  });
}

export async function deleteCommentAction(id: string) {
  return run(async () => {
    const user = await requireUser();
    await deleteComment(user.id, id);
    refresh();
  });
}

export async function setFollowAction(username: string, following: boolean) {
  return run(async () => {
    const user = await requireUser();
    await setFollow(user.id, username, following);
    refresh();
  });
}
