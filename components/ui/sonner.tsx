"use client";

import { useTranslations } from "next-intl";
import { Toaster as Sonner } from "sonner";

import { Character } from "@/components/character";

export function Toaster() {
  const t = useTranslations("common");

  return (
    <Sonner
      position="bottom-center"
      // Above the navigation of phones and the buttons of the wizard.
      offset={{ bottom: "7rem" }}
      mobileOffset={{ bottom: "calc(7rem + env(safe-area-inset-bottom))" }}
      visibleToasts={1}
      icons={{ error: <Character act="gobul:lost" /> }}
      containerAriaLabel={t("notices")}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "flex w-full items-center gap-3 rounded-2xl border-2 border-edge bg-card py-4 pr-5 pl-3 font-sans font-semibold text-ink shadow-lg shadow-shade/20",
          icon: "-mt-16 -mb-4 shrink-0",
          success: "!border-teal !bg-teal-1",
          error: "!border-coral !bg-coral-1",
        },
      }}
    />
  );
}
