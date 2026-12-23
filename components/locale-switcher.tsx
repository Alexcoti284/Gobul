"use client";

import { useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";

import { setLocaleAction } from "@/actions/account";
import { locales } from "@/config/site";
import { cn } from "@/lib/utils";

type LocaleSwitcherProps = {
  short?: boolean; // the codes instead of the names, on phones
};

export function LocaleSwitcher({ short }: LocaleSwitcherProps) {
  const t = useTranslations("locale");
  const current = useLocale();
  const [pending, startTransition] = useTransition();

  return (
    <div
      role="group"
      aria-label={t("label")}
      className="inline-flex rounded-2xl border-2 border-sand-3 bg-card p-1"
    >
      {locales.map((locale) => (
        <button
          key={locale}
          type="button"
          lang={locale}
          aria-pressed={locale === current}
          disabled={pending}
          onClick={() => startTransition(() => setLocaleAction(locale))}
          className="min-h-9 cursor-pointer rounded-xl px-3 text-sm font-extrabold text-soft aria-pressed:bg-turquoise-1 aria-pressed:text-turquoise-dark"
        >
          {short && (
            <span aria-hidden className="sm:hidden">
              {locale.toUpperCase()}
            </span>
          )}
          <span className={cn(short && "sr-only sm:not-sr-only")}>
            {t(locale)}
          </span>
        </button>
      ))}
    </div>
  );
}
