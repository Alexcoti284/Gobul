import { useFormatter, useTranslations } from "next-intl";

// What was not logged is said out loud: never a zero, a gap or "N/A".
export function NotLogged() {
  const t = useTranslations("common");
  return (
    <span className="font-semibold whitespace-nowrap text-soft">
      <span aria-hidden>— </span>
      {t("notLogged")}
    </span>
  );
}

export function Length({ mm }: { mm: number | null }) {
  const format = useFormatter();
  if (mm === null) return <NotLogged />;
  return format.number(mm / 10, {
    style: "unit",
    unit: "centimeter",
    maximumFractionDigits: 1,
  });
}

export function Weight({ grams }: { grams: number | null }) {
  const format = useFormatter();
  if (grams === null) return <NotLogged />;
  return format.number(grams / 1000, {
    style: "unit",
    unit: "kilogram",
    maximumFractionDigits: 3,
  });
}

export function Duration({ from, to }: { from: Date; to: Date }) {
  return <Minutes total={(to.getTime() - from.getTime()) / 60_000} />;
}

export function Minutes({ total }: { total: number }) {
  const t = useTranslations("units");
  const whole = Math.round(total);
  const hours = Math.floor(whole / 60);
  const minutes = whole % 60;
  if (hours === 0) return t("minutes", { minutes });
  return minutes === 0
    ? t("hours", { hours })
    : t("hoursMinutes", { hours, minutes });
}
