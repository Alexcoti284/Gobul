"use client";

import { useTranslations } from "next-intl";
import { useTransition } from "react";

import { setThemeAction } from "@/actions/account";
import { themes, type Theme } from "@/config/site";
import { cn } from "@/lib/utils";

import { MoonIcon, SunIcon } from "./icons";
import { Segmented } from "./ui/segmented";

// Changes the page at once and then remembers it.
function useSetTheme() {
  const [, startTransition] = useTransition();
  return (theme: Theme) => {
    document.documentElement.dataset.theme = theme;
    startTransition(() => setThemeAction(theme));
  };
}

export function ThemeSwitcher({ current }: { current: Theme }) {
  const t = useTranslations("theme");

  return (
    <Segmented
      label={t("label")}
      value={current}
      onChange={useSetTheme()}
      options={themes.map((theme) => ({ value: theme, name: t(theme) }))}
    />
  );
}

type ThemeToggleProps = {
  withName?: boolean; // where there is room to say what it does
  className?: string;
};

// From day to night and back.
export function ThemeToggle({ withName, className }: ThemeToggleProps) {
  const t = useTranslations("theme");
  const setTheme = useSetTheme();

  function toggle() {
    const { theme } = document.documentElement.dataset;
    const isDark =
      theme === "auto"
        ? matchMedia("(prefers-color-scheme: dark)").matches
        : theme === "dark";
    setTheme(isDark ? "light" : "dark");
  }

  const iconClass = withName ? "size-9" : "size-7";
  const nameClass = withName ? "" : "sr-only";

  return (
    <button
      type="button"
      onClick={toggle}
      className={cn(
        "flex size-12 shrink-0 cursor-pointer items-center justify-center inked bg-card hover:bg-mist",
        className,
      )}
    >
      <MoonIcon className={cn(iconClass, "dark:hidden")} />
      <span className={cn(nameClass, "dark:hidden")}>{t("toDark")}</span>
      <SunIcon className={cn(iconClass, "hidden dark:block")} />
      <span className={cn(nameClass, "hidden dark:block")}>{t("toLight")}</span>
    </button>
  );
}
