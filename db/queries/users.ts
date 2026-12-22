import "server-only";

import { eq } from "drizzle-orm";

import { db } from "@/db";
import { users } from "@/db/schema";

// What anyone can see of a profile. The email never leaves this file.
export async function getProfile(username: string) {
  const [user] = await db
    .select({
      id: users.id,
      username: users.username,
      name: users.name,
      avatar: users.avatar,
      bio: users.bio,
      area: users.area,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(eq(users.username, username.toLowerCase()));
  return user ?? null;
}
export type Profile = NonNullable<Awaited<ReturnType<typeof getProfile>>>;
