"use client";

import { useTranslations } from "next-intl";
import { Toaster as Sonner } from "sonner";

export function Toaster() {
  const t = useTranslations("common");

  return (
    <Sonner
      position="top-center"
      containerAriaLabel={t("notices")}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "flex w-full items-center gap-3 rounded-2xl border-2 border-sand-3 bg-card p-4 font-sans font-bold text-ink shadow-lg shadow-shade/20",
          success: "!border-turquoise !bg-turquoise-1",
          error: "!border-coral !bg-coral-1",
        },
      }}
    />
  );
}
