import { X } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

type CloseLinkProps = { href: Route; className?: string };

export function CloseLink({ href, className }: CloseLinkProps) {
  const t = useTranslations("wizard");
  return (
    <Link
      href={href}
      aria-label={t("exit")}
      className={cn(
        "flex size-11 items-center justify-center rounded-full text-soft hover:bg-mist",
        className,
      )}
    >
      <X aria-hidden className="size-7" strokeWidth={3} />
    </Link>
  );
}
