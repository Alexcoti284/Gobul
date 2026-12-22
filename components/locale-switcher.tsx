"use client";

import { useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";

import { setLocaleAction } from "@/actions/account";
import { locales } from "@/config/site";
import { cn } from "@/lib/utils";

export function LocaleSwitcher({ className }: { className?: string }) {
  const t = useTranslations("locale");
  const current = useLocale();
  const [pending, startTransition] = useTransition();

  return (
    <div
      role="group"
      aria-label={t("label")}
      className={cn(
        "inline-flex rounded-2xl border-2 border-sand-3 bg-white p-1",
        className,
      )}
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
          {t(locale)}
        </button>
      ))}
    </div>
  );
}
