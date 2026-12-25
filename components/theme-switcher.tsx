"use client";

import { Moon, Sun, SunMoon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTransition } from "react";

import { setThemeAction } from "@/actions/account";
import { themes, type Theme } from "@/config/site";
import { cn } from "@/lib/utils";

const icons = { light: Sun, auto: SunMoon, dark: Moon };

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
      className="flex w-fit flex-wrap rounded-full border-2 border-edge bg-card p-1"
    >
      {themes.map((theme) => {
        const Icon = icons[theme];
        return (
          <button
            key={theme}
            type="button"
            aria-pressed={theme === current}
            onClick={() => setTheme(theme)}
            className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-4 text-sm font-extrabold text-soft aria-pressed:bg-teal-1 aria-pressed:text-teal-dark"
          >
            <Icon aria-hidden className="size-5" strokeWidth={2.4} />
            {t(theme)}
          </button>
        );
      })}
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
        "flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-edge bg-card hover:bg-mist",
        className,
      )}
    >
      <Moon className="size-6 dark:hidden" strokeWidth={2.4} />
      <Sun className="hidden size-6 dark:block" strokeWidth={2.4} />
    </button>
  );
}
