"use client";

import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import {
  useFormatter,
  useTranslations,
  type DateTimeFormatOptions,
} from "next-intl";
import {
  useId,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
} from "react";
import { flushSync } from "react-dom";

import { toLocalInput } from "@/lib/dates";
import { cn } from "@/lib/utils";

import { Button } from "./button";
import { inputClass } from "./input";

/** The field of the browser, where a date can be typed, with our own calendar in
 *  place of the one it brings. Phones keep theirs, made for fingers. */
export function DateTimeInput(props: ComponentProps<"input">) {
  const t = useTranslations("calendar");
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState<string>(); // while the calendar is open

  function change(next: string) {
    // React only hears of what goes through the setter of the browser.
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    )!.set!.call(input.current, next);
    input.current!.dispatchEvent(new Event("input", { bubbles: true }));
    setValue(next);
  }

  return (
    <div className="relative">
      <input
        {...props}
        ref={input}
        type="datetime-local"
        className={cn(
          inputClass,
          "own-calendar:pr-14 own-calendar:[&::-webkit-calendar-picker-indicator]:hidden",
        )}
      />
      <button
        type="button"
        popoverTarget={id}
        aria-label={t("open")}
        className="absolute inset-y-0 right-0 hidden w-13 cursor-pointer place-items-center text-soft hover:text-ink own-calendar:grid"
      >
        <CalendarDays aria-hidden className="size-6" strokeWidth={2.4} />
      </button>
      <div
        id={id}
        popover="auto"
        onToggle={(event) =>
          setValue(
            event.newState === "open"
              ? input.current!.value || toLocalInput(new Date())
              : undefined,
          )
        }
        className="drop-down max-w-full card p-4 text-ink"
      >
        {value && (
          <Calendar
            value={value}
            onChange={change}
            onDone={() => document.getElementById(id)!.hidePopover()}
          />
        )}
      </div>
    </div>
  );
}

const arrows: Record<string, number> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -7,
  ArrowDown: 7,
};

// A day is its text, "2026-12-24". They are counted in UTC, where all of them
// last the same.
const textOf = (date: Date) => date.toISOString().slice(0, 10);
const addDays = (day: string, count: number) =>
  textOf(new Date(Date.parse(day) + count * 24 * 60 * 60 * 1000));
const startOfMonth = (day: string, count = 0) =>
  textOf(new Date(Date.UTC(+day.slice(0, 4), +day.slice(5, 7) - 1 + count)));

const twoDigits = (number: number) => String(number).padStart(2, "0");

type CalendarProps = {
  value: string; // "2026-12-24T09:30"
  onChange: (value: string) => void;
  onDone: () => void;
};

function Calendar({ value, onChange, onDone }: CalendarProps) {
  const t = useTranslations("calendar");
  const format = useFormatter();
  const grid = useRef<HTMLDivElement>(null);

  const [day, time] = value.split("T");
  const [hour, minute] = time.split(":");
  const now = toLocalInput(new Date());
  const today = now.slice(0, 10);
  // The day the keyboard is on, which is also the one that says the month.
  const [cursor, setCursor] = useState(day);
  const first = startOfMonth(cursor);
  const next = startOfMonth(cursor, 1);

  const write = (date: string | number, options: DateTimeFormatOptions) =>
    format.dateTime(new Date(date), { ...options, timeZone: "UTC" });

  function onKeyDown(event: KeyboardEvent) {
    if (!arrows[event.key]) return;
    event.preventDefault();
    const target = addDays(cursor, arrows[event.key]);
    if (target > today) return;
    flushSync(() => setCursor(target));
    grid.current!.querySelector<HTMLElement>("[tabindex='0']")!.focus();
  }

  return (
    <div className="flex flex-wrap gap-x-5 gap-y-3">
      <div>
        <div className="mb-1 flex items-center justify-between">
          <Button
            variant="ghost"
            size="icon"
            aria-label={t("previous")}
            onClick={() => setCursor(startOfMonth(cursor, -1))}
          >
            <ChevronLeft aria-hidden strokeWidth={3} />
          </Button>
          <p
            aria-live="polite"
            className="font-display text-lg font-semibold first-letter:uppercase"
          >
            {write(first, { month: "long", year: "numeric" })}
          </p>
          <Button
            variant="ghost"
            size="icon"
            aria-label={t("next")}
            disabled={next > today}
            onClick={() => setCursor(next)}
          >
            <ChevronRight aria-hidden strokeWidth={3} />
          </Button>
        </div>
        <div ref={grid} onKeyDown={onKeyDown} className="grid grid-cols-7">
          {/* Weeks start on Monday, like the year 2024. */}
          {Array.from({ length: 7 }, (_, index) => (
            <span
              key={index}
              aria-hidden
              className="py-1 text-center text-sm font-bold text-soft"
            >
              {write(addDays("2024-01-01", index), { weekday: "narrow" })}
            </span>
          ))}
          {Array.from({ length: 31 }, (_, index) => addDays(first, index))
            .filter((date) => date < next)
            .map((date, index) => (
              <button
                key={index}
                type="button"
                aria-label={write(date, { dateStyle: "full" })}
                aria-pressed={date === day}
                aria-current={date === today && "date"}
                disabled={date > today}
                tabIndex={date === cursor ? 0 : -1}
                onClick={() => {
                  setCursor(date);
                  onChange(`${date}T${time}`);
                }}
                style={{
                  gridColumnStart: index
                    ? "auto"
                    : new Date(date).getUTCDay() || 7,
                }}
                className="size-9 cursor-pointer rounded-xl border-2 border-transparent text-sm font-bold hover:bg-mist disabled:pointer-events-none disabled:opacity-40 aria-pressed:border-pen aria-pressed:bg-teal aria-pressed:text-deep aria-[current=date]:border-edge"
              >
                {index + 1}
              </button>
            ))}
        </div>
      </div>

      <div className="flex w-30 flex-col gap-3">
        <TimeSelect
          label={t("hour")}
          value={hour}
          options={Array.from({ length: 24 }, (_, hour) => [
            twoDigits(hour),
            write(Date.UTC(2024, 0, 1, hour), { hour: "2-digit" }),
          ])}
          onChange={(hour) => onChange(`${day}T${hour}:${minute}`)}
        />
        <TimeSelect
          label={t("minute")}
          value={minute}
          options={Array.from({ length: 60 }, (_, minute) => twoDigits(minute))
            .filter((text) => +text % 5 === 0 || text === minute)
            .map((text) => [text, text])}
          onChange={(minute) => onChange(`${day}T${hour}:${minute}`)}
        />
        <Button
          variant="ghost"
          size="sm"
          className="mt-auto"
          onClick={() => {
            setCursor(today);
            onChange(now);
          }}
        >
          {t("now")}
        </Button>
        <Button variant="secondary" size="sm" onClick={onDone}>
          {t("done")}
        </Button>
      </div>
    </div>
  );
}

type TimeSelectProps = {
  label: string;
  value: string;
  options: [value: string, name: string][];
  onChange: (value: string) => void;
};

function TimeSelect({ label, value, options, onChange }: TimeSelectProps) {
  return (
    <label className="text-sm font-extrabold">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`${inputClass} mt-1 whitespace-nowrap`}
      >
        {options.map(([value, name]) => (
          <option key={value} value={value}>
            {name}
          </option>
        ))}
      </select>
    </label>
  );
}
