"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import { Mascot } from "./mascot";

// Greets from the water of the welcome page, and jumps when it is touched.
export function WelcomeMascot() {
  const t = useTranslations("landing");
  const [jumps, setJumps] = useState(0);

  return (
    <button
      type="button"
      aria-label={t("mascot")}
      onClick={() => setJumps(jumps + 1)}
      className="block cursor-pointer rounded-full"
    >
      <Mascot
        key={jumps}
        gesture={jumps ? "jump" : "hello"}
        then="hello"
        className="size-70 tall:size-98"
      />
    </button>
  );
}
