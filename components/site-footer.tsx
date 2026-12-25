import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { cn } from "@/lib/utils";

export async function SiteFooter({ className }: { className?: string }) {
  const t = await getTranslations("landing");

  return (
    <footer className={cn("print:hidden", className)}>
      <div className="mx-auto flex max-w-[74rem] flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-7 lg:px-10">
        <p>{t("credits")}</p>
        <Link
          href="/licenses"
          className="font-bold underline underline-offset-4"
        >
          {t("licenses")}
        </Link>
      </div>
    </footer>
  );
}
