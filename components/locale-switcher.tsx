"use client";

import { useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";

import { setLocaleAction } from "@/actions/account";
import { locales } from "@/config/site";
import { cn } from "@/lib/utils";

import { Segmented } from "./ui/segmented";

type LocaleSwitcherProps = {
  short?: boolean; // the codes instead of the names, on phones
};

export function LocaleSwitcher({ short }: LocaleSwitcherProps) {
  const t = useTranslations("locale");
  const [pending, startTransition] = useTransition();

  return (
    <Segmented
      label={t("label")}
      value={useLocale()}
      disabled={pending}
      onChange={(locale) => startTransition(() => setLocaleAction(locale))}
      options={locales.map((locale) => ({
        value: locale,
        name: (
          <span lang={locale}>
            {short && (
              <span aria-hidden className="sm:hidden">
                {locale.toUpperCase()}
              </span>
            )}
            <span className={cn(short && "sr-only sm:not-sr-only")}>
              {t(locale)}
            </span>
          </span>
        ),
      }))}
    />
  );
}
