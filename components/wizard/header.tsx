import { X } from "lucide-react";
import { useTranslations } from "next-intl";

import { Progress } from "@/components/ui/progress";

type WizardHeaderProps = { step: number; steps: number; onExit: () => void };

export function WizardHeader({ step, steps, onExit }: WizardHeaderProps) {
  const t = useTranslations("wizard");

  return (
    <header className="mx-auto flex w-full max-w-page items-center gap-3 px-3 pt-4 lg:gap-6 lg:px-10 lg:pt-8">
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
        d="M0 24Q125 4 250 24T500 24T750 24T1000 24T1250 24T1500 24T1750 24T2000 24V1000H0Z"
      />
    </svg>
  );
}
