import { defaultTimeZone } from "@/config/site";

// Months travel as "2026-12".
export const isMonth = (value: unknown): value is string =>
  typeof value === "string" && /^20\d\d-(0[1-9]|1[0-2])$/.test(value);

export const currentMonth = (timeZone = defaultTimeZone) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
  }).format(new Date());

export function addMonths(month: string, amount: number) {
  const [year, number] = month.split("-").map(Number);
  const total = year * 12 + number - 1 + amount;
  return `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, "0")}`;
}

// For writing its name, whatever the time zone it is formatted in.
export const middleOf = (month: string) => new Date(`${month}-15T12:00:00Z`);
