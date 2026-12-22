"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getLocale } from "next-intl/server";

import type { Locale } from "@/config/site";
import { db } from "@/db";
import { users } from "@/db/schema";
import { isLocale } from "@/i18n/match-locale";
import { LOCALE_COOKIE } from "@/i18n/request";
import {
  checkLogin,
  deleteAccount,
  register,
  updateProfile,
} from "@/lib/accounts";
import { run } from "@/lib/action";
import { getCurrentUser, logIn, logOut, requireUser } from "@/lib/auth";

// The proxy in front of the app appends the real address at the end.
async function clientIp() {
  const forwarded = (await headers()).get("x-forwarded-for");
  return forwarded?.split(",").at(-1)?.trim() ?? "unknown";
}

export async function registerAction(data: FormData) {
  return run(async () => {
    const userId = await register(
      Object.fromEntries(data),
      await getLocale(),
      await clientIp(),
    );
    await logIn(userId);
    redirect("/feed");
  });
}

export async function loginAction(data: FormData) {
  return run(async () => {
    await logIn(await checkLogin(Object.fromEntries(data), await clientIp()));
    redirect("/feed");
  });
}

export async function logoutAction() {
  await logOut();
  redirect("/");
}

export async function setLocaleAction(locale: Locale) {
  if (!isLocale(locale)) return;
  const user = await getCurrentUser();
  if (user) {
    await db.update(users).set({ locale }).where(eq(users.id, user.id));
  }
  (await cookies()).set(LOCALE_COOKIE, locale, {
    path: "/",
    sameSite: "lax",
    maxAge: 365 * 24 * 3600,
  });
}

export async function updateProfileAction(data: FormData) {
  return run(async () => {
    const user = await requireUser();
    const { avatar, ...fields } = Object.fromEntries(data);
    const photo =
      avatar instanceof File && avatar.size > 0
        ? avatar
        : avatar === "remove"
          ? "remove"
          : null;
    await updateProfile(user, fields, photo);
  });
}

export async function deleteAccountAction(data: FormData) {
  return run(async () => {
    const user = await requireUser();
    await deleteAccount(user.id, String(data.get("password") ?? ""));
    await logOut();
    redirect("/");
  });
}
