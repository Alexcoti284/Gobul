import { X } from "lucide-react";
import { useTranslations } from "next-intl";

import { Progress } from "@/components/ui/progress";

type WizardHeaderProps = { step: number; steps: number; onExit: () => void };

export function WizardHeader({ step, steps, onExit }: WizardHeaderProps) {
  const t = useTranslations("wizard");

  return (
    <header className="mx-auto flex w-full max-w-5xl items-center gap-3 px-3 pt-4 lg:gap-6 lg:px-10 lg:pt-10">
      <button
        type="button"
        onClick={onExit}
        aria-label={t("exit")}
        className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-soft hover:bg-sand-1"
      >
        <X aria-hidden className="size-7" strokeWidth={3} />
      </button>
      <Progress
        value={(step / steps) * 100}
        label={t("progress", { step, steps })}
        className="mr-2"
      />
    </header>
  );
}
