import { readFile } from "node:fs/promises";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("landing"))("licenses") };
}

// The licence texts are legal notices, so they are shown as they are.
export default async function LicensesPage() {
  const t = await getTranslations("landing");
  const notices = await readFile("THIRD_PARTY_NOTICES.md", "utf8");

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="text-3xl">{t("licenses")}</h1>
      <pre
        lang="en"
        className="mt-6 font-sans text-sm leading-relaxed break-words whitespace-pre-wrap text-soft"
      >
        {notices}
      </pre>
    </div>
  );
}
