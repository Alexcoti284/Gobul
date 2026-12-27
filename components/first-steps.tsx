import { Check } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import type { FirstSteps as Steps } from "@/db/queries/users";
import { cn } from "@/lib/utils";

import { CatchIcon, PeopleIcon, SpotsIcon } from "./icons";

const steps = [
  { key: "catch", href: "/log/catch", icon: CatchIcon },
  { key: "spot", href: "/spots", icon: SpotsIcon },
  { key: "follow", href: "/people", icon: PeopleIcon },
] as const;

const floatClass =
  "flex size-16 raised items-center justify-center rounded-full bg-card group-active:translate-y-[3px] group-active:shadow-none hover:animate-none";

// What to try first, along a line that hangs from one float to the next.
export function FirstSteps({ done }: { done: Steps }) {
  const t = useTranslations("firstSteps");
  const next = steps.find(({ key }) => !done[key]);

  return (
    <section aria-labelledby="first-steps" className="card px-3 py-5 sm:px-5">
      <h2 id="first-steps" className="px-2 text-xl sm:px-0">
        {t("title")}
      </h2>
      <ol className="relative mx-auto mt-4 grid max-w-2xl grid-cols-3">
        <svg
          aria-hidden
          viewBox="0 0 100 12"
          preserveAspectRatio="none"
          className="absolute top-8 left-1/6 h-6 w-2/3 stroke-pen"
          fill="none"
          strokeWidth="2.5"
        >
          <path
            d="M0 0Q24 14 50 0 77 13 100 0"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {steps.map(({ key, href, icon: Icon }) => (
          <li key={key} className="relative">
            {done[key] ? (
              <span className="flex flex-col items-center gap-2 px-1 text-center text-sm leading-tight font-extrabold text-soft">
                <span className="flex size-16 items-center justify-center inked rounded-full bg-teal text-deep [--pen:--theme(--color-deep)]">
                  <Check aria-hidden className="size-8" strokeWidth={3.5} />
                </span>
                {t(key)}
                <span className="sr-only">{t("done")}</span>
              </span>
            ) : (
              <Link
                href={href}
                className="group flex flex-col items-center gap-2 px-1 text-center text-sm leading-tight font-extrabold"
              >
                <span
                  className={cn(
                    floatClass,
                    key === next?.key && "bg-sun [--pen:--theme(--color-deep)]",
                  )}
                >
                  <Icon className="size-9" />
                </span>
                {t(key)}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
