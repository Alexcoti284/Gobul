import { LogOut } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { logoutAction } from "@/actions/account";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { Place } from "@/components/place";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";
import { getTheme } from "@/lib/theme";

import { DeleteAccount } from "./delete-account";
import { ProfileForm } from "./profile-form";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("settings"))("title") };
}

export default async function SettingsPage() {
  const user = await requireUser();
  const t = await getTranslations();

  return (
    <>
      <Place name="deck" act="cranc:idle" title={t("settings.title")} low />
      <div className="max-w-xl lg:max-w-4xl [&>section]:gap-8 lg:[&>section]:grid lg:[&>section]:grid-cols-[14rem_1fr]">
        <section className="mt-8">
          <h2 className="mb-4 text-xl">{t("settings.profile")}</h2>
          <ProfileForm user={user} />
        </section>

        <section className="mt-10 border-t-2 border-line pt-8">
          <h2 className="mb-4 text-xl">{t("locale.label")}</h2>
          <LocaleSwitcher />
        </section>

        <section className="mt-10 border-t-2 border-line pt-8">
          <h2 className="mb-4 text-xl">{t("theme.label")}</h2>
          <ThemeSwitcher current={await getTheme()} />
        </section>

        <section className="mt-10 border-t-2 border-line pt-8">
          <h2 className="mb-4 text-xl">{t("settings.account")}</h2>
          <div>
            <p className="mb-5 font-semibold break-words text-soft">
              {user.email}
            </p>
            <div className="flex flex-wrap gap-4">
              <form action={logoutAction}>
                <Button type="submit" variant="secondary">
                  <LogOut aria-hidden />
                  {t("auth.logout")}
                </Button>
              </form>
              <DeleteAccount />
            </div>
          </div>
        </section>

        <section className="mt-10 border-t-2 border-line pt-8">
          <h2 className="mb-4 text-xl">{t("settings.about")}</h2>
          <ul className="flex flex-wrap gap-x-6 gap-y-3 font-semibold text-teal-dark underline underline-offset-4">
            <li>
              <Link href="/credits">{t("credits.title")}</Link>
            </li>
            <li>
              <Link href="/licenses">{t("landing.licenses")}</Link>
            </li>
          </ul>
        </section>
      </div>
    </>
  );
}
