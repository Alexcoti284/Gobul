import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { loginAction } from "@/actions/account";
import { ActionForm, Field, SubmitButton } from "@/components/action-form";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("auth"))("login") };
}

export default async function LoginPage() {
  const t = await getTranslations("auth");
  const email = process.env.CONTACT_EMAIL;

  return (
    <>
      <h1 className="text-3xl">{t("loginTitle")}</h1>
      <p className="mt-1 mb-6 text-lg text-soft">{t("loginText")}</p>
      <ActionForm action={loginAction}>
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
          autoComplete="current-password"
        />
        <SubmitButton>{t("login")}</SubmitButton>
      </ActionForm>
      {/* The app sends no email, so a new password comes from a person. */}
      {email && (
        <p className="mt-5 text-center text-soft">
          {t.rich("forgot", {
            email,
            link: (text) => (
              <a
                href={`mailto:${email}`}
                className="underline underline-offset-4"
              >
                {text}
              </a>
            ),
          })}
        </p>
      )}
      <p className="mt-8 text-center font-bold">
        {t.rich("noAccount", {
          link: (text) => (
            <Link
              href="/register"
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
