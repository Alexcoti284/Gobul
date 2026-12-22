import type { Route } from "next";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { Button } from "./ui/button";

export function ShowMore({ href }: { href: string }) {
  const t = useTranslations("common");
  return (
    <Button variant="secondary" className="mx-auto mt-6 flex w-fit" asChild>
      <Link scroll={false} href={href as Route}>
        {t("showMore")}
      </Link>
    </Button>
  );
}
