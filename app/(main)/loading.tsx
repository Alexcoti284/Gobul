import { useTranslations } from "next-intl";

import { PixelIcon } from "@/components/pixel-icon";
import { Wave } from "@/components/wave";

// A float bobbing on the water while the page arrives.
export default function Loading() {
  const t = useTranslations("common");
  return (
    <div
      role="status"
      className="flex min-h-[60dvh] flex-col items-center justify-center"
    >
      <span className="w-24 overflow-hidden rounded-b-2xl">
        <PixelIcon
          name="float"
          scale={4}
          className="mx-auto -mb-9 animate-bob"
        />
        <Wave moving className="relative text-turquoise" />
        <span aria-hidden className="block h-4 bg-turquoise" />
      </span>
      <span className="sr-only">{t("loading")}</span>
    </div>
  );
}
