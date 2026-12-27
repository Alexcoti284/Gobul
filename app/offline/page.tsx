import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";

import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: (await getTranslations("offline"))("title"),
    robots: { index: false },
  };
}

// public/sw.js keeps a copy and shows it in place of any page that cannot be
// loaded, so it must not have anything personal.
export default function OfflinePage() {
  const t = useTranslations();
  return (
    <main className="flex min-h-dvh items-center">
      <EmptyState
        act="candil:empty"
        heading="h1"
        title={t("offline.title")}
        text={t("offline.text")}
      >
        <Button asChild>
          {/* An empty address loads again the page that failed. */}
          <a href="">{t("common.retry")}</a>
        </Button>
      </EmptyState>
    </main>
  );
}
