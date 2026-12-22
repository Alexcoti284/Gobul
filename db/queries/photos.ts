import "server-only";

import { and, eq, or } from "drizzle-orm";

import { db } from "@/db";
import { catches, users } from "@/db/schema";

// Avatars are visible to everyone who is logged in; the photo of a catch, only
// to its owner unless the catch is public.
export async function canSeePhoto(viewerId: string, photo: string) {
  const [catchRow] = await db
    .select({ id: catches.id })
    .from(catches)
    .where(
      and(
        eq(catches.photo, photo),
        or(eq(catches.userId, viewerId), eq(catches.isPublic, true)),
      ),
    );
  if (catchRow) return true;

  const [avatar] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.avatar, photo));
  return !!avatar;
}
