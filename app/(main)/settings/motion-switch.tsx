"use client";

import { useTranslations } from "next-intl";
import { useTransition } from "react";

import { setMotionAction } from "@/actions/account";
import { Switch } from "@/components/switch";

export function MotionSwitch({ isStill }: { isStill: boolean }) {
  const t = useTranslations("settings");
  const [, startTransition] = useTransition();

  return (
    <Switch
      name="motion"
      label={t("motion")}
      hint={t("motionText")}
      defaultChecked={!isStill}
      onChange={({ target }) => {
        const still = !target.checked;
        document.documentElement.dataset.motion = still ? "still" : "";
        startTransition(() => setMotionAction(still));
      }}
    />
  );
}
