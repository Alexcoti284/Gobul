import { X } from "lucide-react";
import { useTranslations } from "next-intl";

import { Progress } from "@/components/ui/progress";

type WizardHeaderProps = { step: number; steps: number; onExit: () => void };

export function WizardHeader({ step, steps, onExit }: WizardHeaderProps) {
  const t = useTranslations("wizard");

  return (
    <header className="mx-auto flex w-full max-w-5xl items-center gap-3 px-3 pt-4 lg:gap-6 lg:px-10 lg:pt-8">
      <Tide value={step / steps} />
      <button
        type="button"
        onClick={onExit}
        aria-label={t("exit")}
        className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-soft hover:bg-mist"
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

// The water behind the page, which rises with each step.
function Tide({ value }: { value: number }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 2000 1000"
      preserveAspectRatio="xMidYMin slice"
      className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-dvh w-full transition-transform duration-700 ease-out"
      style={{ transform: `translateY(${90 - value * 58}%)` }}
    >
      <path
        className="fill-sea-1"
        d="M0 30 170 8 360 26 560 4 780 28 960 10 1170 30 1380 6 1580 24 1790 8 2000 26V1000H0Z"
      />
      <path
        className="fill-sea-2/30"
        d="M170 8 360 26 250 96ZM560 4 780 28 640 104ZM960 10 1170 30 1050 92ZM1380 6 1580 24 1460 100ZM1790 8 2000 26 1880 90Z"
      />
      <path
        className="fill-white/50 dark:fill-white/4"
        d="M0 30 170 8 90 84ZM360 26 560 4 450 78ZM780 28 960 10 860 88ZM1170 30 1380 6 1260 80ZM1580 24 1790 8 1680 86Z"
      />
    </svg>
  );
}
