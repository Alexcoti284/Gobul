import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { modelCredits } from "@/data/credits";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("credits"))("title") };
}

const linkClass = "font-semibold text-teal-dark underline underline-offset-4";

export default async function CreditsPage() {
  const t = await getTranslations("credits");

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 lg:py-12">
      <h1 className="text-4xl lg:text-5xl">{t("title")}</h1>
      <p className="mt-3 max-w-prose text-lg text-pretty text-soft">
        {t("text")}
      </p>

      <ul className="mt-8 grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {modelCredits.map(({ file, title, author, url, license }) => (
          <li key={file}>
            {/* eslint-disable-next-line @next/next/no-img-element -- already small */}
            <img
              src={`/art/models/${file}.webp`}
              alt=""
              width={640}
              height={400}
              loading="lazy"
              className="h-auto w-full rounded-3xl bg-sea-2"
            />
            <h2 lang="en" className="mt-4 text-2xl">
              {title}
            </h2>
            <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
              <dt className="text-soft">{t("author")}</dt>
              <dd className="font-semibold">{author}</dd>
              <dt className="text-soft">{t("license")}</dt>
              <dd>
                <a href={license.url} rel="license" className={linkClass}>
                  {license.name}
                </a>
              </dd>
              <dt className="text-soft">{t("original")}</dt>
              <dd>
                <a href={url} className={linkClass}>
                  {t("site")}
                </a>
              </dd>
            </dl>
          </li>
        ))}
      </ul>

      <div className="mt-12 max-w-prose space-y-3 text-pretty">
        <p>{t("changes")}</p>
        <p>{t("own")}</p>
        <p>
          {t.rich("rest", {
            link: (text) => (
              <Link href="/licenses" className={linkClass}>
                {text}
              </Link>
            ),
          })}
        </p>
      </div>
    </div>
  );
}
