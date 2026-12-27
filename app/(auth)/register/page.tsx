import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { registerAction } from "@/actions/account";
import { ActionForm, Field, SubmitButton } from "@/components/action-form";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("auth"))("registerTitle") };
}

export default async function RegisterPage() {
  const t = await getTranslations("auth");

  return (
    <>
      <h1 className="text-3xl">{t("registerTitle")}</h1>
      <p className="mt-1 mb-6 text-lg text-soft">{t("registerText")}</p>
      <ActionForm action={registerAction}>
        <Field
          name="username"
          label={t("username")}
          hint={t("usernameHint")}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={20}
        />
        <Field
          name="email"
          type="email"
          label={t("email")}
          autoComplete="email"
        />
        <Field
          name="password"
          type="password"
          label={t("password")}
          hint={t("passwordHint")}
          autoComplete="new-password"
        />
        <SubmitButton>{t("register")}</SubmitButton>
      </ActionForm>
      <p className="mt-5 text-center text-soft">
        {t.rich("privacy", {
          link: (text) => (
            <Link href="/privacy" className="underline underline-offset-4">
              {text}
            </Link>
          ),
        })}
      </p>
      <p className="mt-5 text-center font-bold">
        {t.rich("haveAccount", {
          link: (text) => (
            <Link
              href="/login"
              className="text-teal-dark underline underline-offset-4"
            >
              {text}
            </Link>
          ),
        })}
      </p>
    </>
  );
}
