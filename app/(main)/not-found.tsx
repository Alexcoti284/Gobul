import Link from "next/link";
import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  const t = useTranslations("errorPage");
  return (
    <div className="flex min-h-[60dvh] items-center">
      <EmptyState
        act="candil:empty"
        heading="h1"
        title={t("notFoundTitle")}
        text={t("notFoundText")}
      >
        <Button asChild>
          <Link href="/feed">{t("goHome")}</Link>
        </Button>
      </EmptyState>
    </div>
  );
}
