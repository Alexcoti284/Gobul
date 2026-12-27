"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";

import { EmptyState } from "./empty-state";
import { Button } from "./ui/button";

export type ErrorProps = { error: unknown; retry: () => void };

export function ErrorMessage({ error, retry }: ErrorProps) {
  const t = useTranslations();
  useEffect(() => console.error(error), [error]);

  return (
    <EmptyState
      act="candil:error"
      heading="h1"
      title={t("errorPage.errorTitle")}
      text={t("errorPage.errorText")}
    >
      <Button onClick={retry}>{t("common.retry")}</Button>
    </EmptyState>
  );
}
