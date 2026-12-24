import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { cn } from "@/lib/utils";

export async function SiteFooter({ className }: { className?: string }) {
  const t = await getTranslations("landing");

  return (
    <footer className={cn("print:hidden", className)}>
      <div className="mx-auto flex max-w-[74rem] flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-7 lg:px-10">
        <p>{t("credits")}</p>
        <p className="flex gap-6 font-semibold text-white underline underline-offset-4">
          <Link href="/credits">{t("models")}</Link>
          <Link href="/licenses">{t("licenses")}</Link>
        </p>
      </div>
    </footer>
  );
}
