"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getLocale } from "next-intl/server";

import type { Locale, Theme } from "@/config/site";
import { db } from "@/db";
import { users } from "@/db/schema";
import { isLocale } from "@/i18n/match-locale";
import { LOCALE_COOKIE } from "@/i18n/request";
import {
  changePassword,
  changePicture,
  checkLogin,
  deleteAccount,
  register,
  updateProfile,
} from "@/lib/accounts";
import { refreshMenu, run } from "@/lib/action";
import { getCurrentUser, logIn, logOut, requireUser } from "@/lib/auth";
import { flash } from "@/lib/flash";
import { isTheme, STILL_COOKIE, THEME_COOKIE } from "@/lib/theme";

const preference = {
  path: "/",
  sameSite: "lax",
  maxAge: 365 * 24 * 3600,
} as const;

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
    await flash("welcome");
    redirect("/feed");
  });
}

export async function loginAction(data: FormData) {
  return run(async () => {
    await logIn(await checkLogin(Object.fromEntries(data), await clientIp()));
    await flash("hello");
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
  (await cookies()).set(LOCALE_COOKIE, locale, preference);
}

export async function setThemeAction(theme: Theme) {
  if (isTheme(theme)) (await cookies()).set(THEME_COOKIE, theme, preference);
}

export async function setMotionAction(isStill: boolean) {
  const store = await cookies();
  if (isStill) store.set(STILL_COOKIE, "1", preference);
  else store.delete(STILL_COOKIE);
}

export async function updateProfileAction(data: FormData) {
  return run(async () => {
    const user = await requireUser();
    await updateProfile(user.id, Object.fromEntries(data));
    refreshMenu();
  });
}

// A photo of their own or, without it, only the initial. The drawings are put on
// like everything else that comes in chests.
export async function changePictureAction(data: FormData) {
  return run(async () => {
    const photo = data.get("photo");
    await changePicture(
      await requireUser(),
      photo instanceof File ? photo : null,
    );
    refreshMenu();
  });
}

export async function changePasswordAction(data: FormData) {
  return run(async () => {
    const user = await requireUser();
    await changePassword(user.id, Object.fromEntries(data));
    await logIn(user.id); // this device does not have to ask again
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
