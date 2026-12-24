import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";

import { EmptyState } from "@/components/empty-state";
import { Scenery, Shore } from "@/components/place";
import { Button } from "@/components/ui/button";
import sleep from "@/data/art/moves/gobul-sleep.json";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: (await getTranslations("offline"))("title"),
    robots: { index: false },
  };
}

// public/sw.js keeps a copy and shows it in place of any page that cannot be
// loaded, so it must not have anything personal. It also has to carry its
// gesture: there would be no way to ask for it.
export default function OfflinePage() {
  const t = useTranslations();
  return (
    <main>
      <div className="relative h-[40dvh]">
        <Scenery name="bay" />
        <Shore />
      </div>
      <div className="relative -mt-32">
        <EmptyState
          act="gobul:sleep"
          move={sleep}
          heading="h1"
          title={t("offline.title")}
          text={t("offline.text")}
        >
          <Button asChild>
            {/* An empty address loads again the page that failed. */}
            <a href="">{t("common.retry")}</a>
          </Button>
        </EmptyState>
      </div>
    </main>
  );
}
