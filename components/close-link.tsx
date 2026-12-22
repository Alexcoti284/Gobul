import { X } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { useTranslations } from "next-intl";

export function CloseLink({ href }: { href: Route }) {
  const t = useTranslations("wizard");
  return (
    <Link
      href={href}
      aria-label={t("exit")}
      className="flex size-11 items-center justify-center rounded-full text-soft hover:bg-sand-1"
    >
      <X aria-hidden className="size-7" strokeWidth={3} />
    </Link>
  );
}
