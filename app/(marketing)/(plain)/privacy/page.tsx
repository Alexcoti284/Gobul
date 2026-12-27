import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { PageHeader } from "@/components/page-header";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("privacy");
  return { title: t("title"), description: t("text") };
}

// Change it with the text.
const updated = new Date("2026-12-27T12:00:00Z");

const link = (href: string) =>
  function PolicyLink(text: ReactNode) {
    return (
      <a
        href={href}
        className="font-bold text-teal-dark underline underline-offset-4"
      >
        {text}
      </a>
    );
  };

function Part({ title, children }: { title: string; children: ReactNode[] }) {
  return (
    <section className="mb-9 break-inside-avoid">
      <h2 className="text-2xl">{title}</h2>
      {children.map(
        (paragraph, i) =>
          paragraph && (
            <p key={i} className="mt-3 text-lg text-pretty">
              {paragraph}
            </p>
          ),
      )}
    </section>
  );
}

// What it says has to be true: it changes together with what the app stores.
export default async function PrivacyPage() {
  const t = await getTranslations("privacy");
  const format = await getFormatter();
  // Whoever puts the app on the internet answers for its data.
  const { OWNER_NAME: name, CONTACT_EMAIL: email } = process.env;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pt-4 pb-16 lg:max-w-page lg:px-10">
      <PageHeader act="cranc:idle" title={t("title")} text={t("text")} />

      <div className="mt-9 gap-x-16 lg:columns-2 2xl:columns-3">
        <Part title={t("stored.title")}>
          {t("stored.account")}
          {t("stored.profile")}
          {t("stored.fishing")}
          {t("stored.photos")}
          {t("stored.limits")}
          {t("stored.why")}
        </Part>
        <Part title={t("seen.title")}>
          {t("seen.public")}
          {t("seen.private")}
          {t("seen.trip")}
          {t("seen.email")}
        </Part>
        <Part title={t("device.title")}>
          {t("device.cookies")}
          {t("device.measure")}
          {t("device.location")}
        </Part>
        <Part title={t("maps.title")}>
          {[
            t.rich("maps.text", {
              link: link("https://osmfoundation.org/wiki/Privacy_Policy"),
            }),
          ]}
        </Part>
        <Part title={t("rights.title")}>
          {t("rights.settings")}
          {t.rich("rights.complain", { link: link("https://www.aepd.es") })}
        </Part>
        {(name || email) && (
          <Part title={t("owner.title")}>
            {name && t("owner.name", { name })}
            {email &&
              t.rich("owner.email", { email, link: link(`mailto:${email}`) })}
          </Part>
        )}
      </div>

      <p className="text-soft">
        {t("updated", {
          date: format.dateTime(updated, { dateStyle: "long" }),
        })}
      </p>
    </div>
  );
}
