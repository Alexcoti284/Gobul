"use client";

import { useTranslations } from "next-intl";
import { useTransition } from "react";

import { setThemeAction } from "@/actions/account";
import { Icon } from "@/components/icon";
import { themes, type Theme } from "@/config/site";
import { cn } from "@/lib/utils";

const icons = { light: "sun", auto: "auto", dark: "moon" } as const;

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
  const setTheme = useSetTheme();

  return (
    <div
      role="group"
      aria-label={t("label")}
      className="flex w-fit flex-wrap rounded-2xl border-2 border-edge bg-card p-1"
    >
      {themes.map((theme) => (
        <button
          key={theme}
          type="button"
          aria-pressed={theme === current}
          onClick={() => setTheme(theme)}
          className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-3 text-sm font-bold text-soft aria-pressed:bg-teal-1 aria-pressed:text-teal-dark max-sm:flex-col max-sm:gap-1 max-sm:py-2"
        >
          <Icon name={icons[theme]} className="size-7" />
          {t(theme)}
        </button>
      ))}
    </div>
  );
}

// From day to night and back, for places without room for more.
export function ThemeToggle({ className }: { className?: string }) {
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

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={t("toggle")}
      title={t("toggle")}
      className={cn(
        "flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-2xl border-2 border-edge bg-card hover:bg-mist",
        className,
      )}
    >
      <Icon name="moon" className="dark:hidden" />
      <Icon name="sun" className="hidden dark:block" />
    </button>
  );
}
