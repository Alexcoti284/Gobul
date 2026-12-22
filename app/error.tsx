"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";

export default function ErrorPage({
  error,
  retry,
}: {
  error: Error;
  retry: () => void;
}) {
  const t = useTranslations();
  useEffect(() => console.error(error), [error]);

  return (
    <div className="flex min-h-[70dvh] items-center">
      <EmptyState
        mood="lost"
        title={t("errorPage.errorTitle")}
        text={t("errorPage.errorText")}
      >
        <Button onClick={retry}>{t("common.retry")}</Button>
      </EmptyState>
    </div>
  );
}
