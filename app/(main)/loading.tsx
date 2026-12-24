import { useTranslations } from "next-intl";

import { Icon } from "@/components/icon";

// A float bobbing on the water while the page arrives.
export default function Loading() {
  const t = useTranslations("common");
  return (
    <div
      role="status"
      className="flex min-h-[70dvh] items-center justify-center"
    >
      <span className="relative block h-24 w-32 overflow-hidden rounded-3xl">
        <Icon name="float" className="mx-auto size-18 animate-bob" />
        <svg
          aria-hidden
          viewBox="0 0 128 48"
          className="absolute inset-x-0 bottom-0"
        >
          <path
            className="fill-teal"
            d="M0 9 18 3 40 10 64 4 88 11 108 3 128 8V48H0Z"
          />
          <path
            className="fill-white/35"
            d="M18 3 40 10 26 20ZM64 4 88 11 72 22ZM108 3 128 8 114 19Z"
          />
          <path
            className="fill-deep/12"
            d="M0 9 18 3 8 24ZM40 10 64 4 50 27ZM88 11 108 3 97 28ZM26 48 50 27 78 48Z"
          />
        </svg>
      </span>
      <span className="sr-only">{t("loading")}</span>
    </div>
  );
}
