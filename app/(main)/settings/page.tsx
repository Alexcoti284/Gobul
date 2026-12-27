import { Download, LogOut } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { logoutAction } from "@/actions/account";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { PageHeader } from "@/components/page-header";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { Button } from "@/components/ui/button";
import { getBelongings } from "@/db/queries/rewards";
import { requireUser } from "@/lib/auth";
import { getStill, getTheme } from "@/lib/theme";

import { ChangePassword } from "./change-password";
import { DeleteAccount } from "./delete-account";
import { MotionSwitch } from "./motion-switch";
import { ProfileForm } from "./profile-form";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("settings"))("title") };
}

export default async function SettingsPage() {
  const user = await requireUser();
  const t = await getTranslations();

  return (
    <>
      <PageHeader act="cranc:idle" title={t("settings.title")} />
      <div className="max-w-xl lg:max-w-4xl [&>section]:gap-8 lg:[&>section]:grid lg:[&>section]:grid-cols-[14rem_1fr]">
        <section className="mt-8">
          <h2 className="mb-4 text-xl">{t("settings.profile")}</h2>
          <ProfileForm user={user} belongings={await getBelongings(user.id)} />
        </section>

        <section className="mt-10 border-t-2 border-line pt-8">
          <h2 className="mb-4 text-xl">{t("locale.label")}</h2>
          <LocaleSwitcher />
        </section>

        <section className="mt-10 border-t-2 border-line pt-8">
          <h2 className="mb-4 text-xl">{t("theme.label")}</h2>
          <div className="flex flex-col gap-5">
            <ThemeSwitcher current={await getTheme()} />
            <MotionSwitch isStill={await getStill()} />
          </div>
        </section>

        <section className="mt-10 border-t-2 border-line pt-8">
          <h2 className="mb-4 text-xl">{t("export.title")}</h2>
          <div>
            <p className="mb-5 text-soft">{t("export.text")}</p>
            <div className="flex flex-wrap gap-4">
              {(["catches", "trips", "spots"] as const).map((file) => (
                <Button key={file} asChild variant="secondary">
                  <a href={`/api/export/${file}`} download>
                    <Download aria-hidden />
                    {t(`export.${file}`)}
                  </a>
                </Button>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-10 border-t-2 border-line pt-8">
          <h2 className="mb-4 text-xl">{t("settings.account")}</h2>
          <div>
            <p className="mb-5 font-bold break-words text-soft">{user.email}</p>
            <div className="flex flex-wrap gap-4">
              <ChangePassword />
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
          <div className="flex gap-6 font-bold text-teal-dark underline underline-offset-4">
            <Link href="/privacy">{t("privacy.title")}</Link>
            <Link href="/licenses">{t("landing.licenses")}</Link>
          </div>
        </section>
      </div>
    </>
  );
}
