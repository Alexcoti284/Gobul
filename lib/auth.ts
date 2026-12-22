import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { eq, getTableColumns, lt } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { db } from "@/db";
import { authSessions, users } from "@/db/schema";

const COOKIE = "session";
const DAY = 86_400_000;
const LIFETIME = 30 * DAY;

const hash = (token: string) =>
  createHash("sha256").update(token).digest("hex");

const { passwordHash: _, ...publicColumns } = getTableColumns(users);

export async function createAuthSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  await db.delete(authSessions).where(lt(authSessions.expiresAt, new Date()));
  await db.insert(authSessions).values({
    id: hash(token),
    userId,
    expiresAt: new Date(Date.now() + LIFETIME),
  });
  return token;
}

export async function findUserByToken(token: string) {
  const id = hash(token);
  const [row] = await db
    .select({ user: publicColumns, expiresAt: authSessions.expiresAt })
    .from(authSessions)
    .innerJoin(users, eq(users.id, authSessions.userId))
    .where(eq(authSessions.id, id));

  const left = row ? row.expiresAt.getTime() - Date.now() : 0;
  if (left <= 0) return null;

  // Whoever keeps using the app stays logged in.
  if (left < LIFETIME / 2) {
    await db
      .update(authSessions)
      .set({ expiresAt: new Date(Date.now() + LIFETIME) })
      .where(eq(authSessions.id, id));
  }
  return row.user;
}

export async function deleteAuthSession(token: string) {
  await db.delete(authSessions).where(eq(authSessions.id, hash(token)));
}

export async function logIn(userId: string) {
  const token = await createAuthSession(userId);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    // Only plain http:// addresses, such as localhost, opt out.
    secure: !process.env.APP_URL?.startsWith("http://"),
    path: "/",
    maxAge: 365 * 24 * 3600, // the database decides when it really expires
  });
}

export async function logOut() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await deleteAuthSession(token);
  jar.delete(COOKIE);
}

export const getCurrentUser = cache(async () => {
  const token = (await cookies()).get(COOKIE)?.value;
  return token ? findUserByToken(token) : null;
});

export async function requireUser() {
  return (await getCurrentUser()) ?? redirect("/login");
}

export type CurrentUser = Awaited<ReturnType<typeof requireUser>>;
