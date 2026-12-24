import Link from "next/link";
import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/empty-state";
import { Scenery, Shore } from "@/components/place";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  const t = useTranslations("errorPage");
  return (
    <main>
      <div className="relative h-[40dvh]">
        <Scenery name="islands" />
        <Shore />
      </div>
      <div className="relative -mt-32">
        <EmptyState
          act="gobul:lost"
          heading="h1"
          title={t("notFoundTitle")}
          text={t("notFoundText")}
        >
          <Button asChild>
            <Link href="/">{t("goHome")}</Link>
          </Button>
        </EmptyState>
      </div>
    </main>
  );
}
