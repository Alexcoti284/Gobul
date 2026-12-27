import { useFormatter, useTranslations } from "next-intl";

import { middleOf } from "@/lib/months";
import { cn } from "@/lib/utils";

type MonthChartProps = {
  title: string;
  tone: "teal" | "sea";
  data: { month: string; value: number }[];
  format: (value: number) => string;
};

// The smallest round step that covers the highest value in up to four lines.
function stepFor(highest: number) {
  const power = 10 ** Math.floor(Math.log10(Math.max(highest, 1) / 4));
  const step = [1, 2, 5, 10]
    .map((n) => n * power)
    .find((n) => n * 4 >= highest);
  return Math.max(1, step ?? 1);
}

// Columns, one per month. Each one tells its value on hover or tap, and to
// screen readers. With the keyboard, the same numbers are in the table below.
export function MonthChart({ title, tone, data, format }: MonthChartProps) {
  const t = useTranslations("stats");
  const formatter = useFormatter();
  const highest = Math.max(...data.map(({ value }) => value));
  const step = stepFor(highest);
  const lines = Math.max(1, Math.ceil(highest / step));
  const name = (
    month: string,
    options: { year?: "numeric"; month: "short" | "long" },
  ) => formatter.dateTime(middleOf(month), options);

  return (
    <figure className="card p-4 lg:p-5">
      <figcaption className="font-extrabold">{title}</figcaption>
      <div className="mt-8 flex h-40 gap-2 lg:h-52">
        <div
          aria-hidden
          className="flex flex-col-reverse justify-between text-right text-xs leading-none font-bold text-soft tabular-nums"
        >
          {Array.from({ length: lines + 1 }, (_, i) => (
            <span key={i} className="-my-1.5">
              {formatter.number(i * step)}
            </span>
          ))}
        </div>
        <div className="relative flex-1">
          <div
            aria-hidden
            className="absolute inset-0 flex flex-col-reverse justify-between"
          >
            {Array.from({ length: lines + 1 }, (_, i) => (
              <span key={i} className="h-px bg-line" />
            ))}
          </div>
          <ol className="absolute inset-0 flex">
            {data.map(({ month, value }, i) => (
              <li
                key={month}
                tabIndex={-1}
                className="group relative flex h-full flex-1 items-end justify-center rounded-lg outline-offset-0"
              >
                <span
                  className={cn(
                    "w-3/5 max-w-7 rounded-t-md border-2 border-b-0 border-pen transition-opacity group-hover:opacity-75 group-focus:opacity-75",
                    tone === "sea" ? "bg-gobul" : "bg-teal",
                    value === 0 && "border-0",
                  )}
                  style={{ height: `${(value / (lines * step)) * 100}%` }}
                />
                {value === highest &&
                  value > 0 &&
                  data.findIndex((d) => d.value === highest) === i && (
                    <span
                      aria-hidden
                      className="absolute pb-1 text-xs font-extrabold group-hover:invisible group-focus:invisible"
                      style={{ bottom: `${(value / (lines * step)) * 100}%` }}
                    >
                      {formatter.number(value, { maximumFractionDigits: 1 })}
                    </span>
                  )}
                <span
                  className={cn(
                    "pointer-events-none absolute z-10 mb-1 rounded-xl bg-ink px-3 py-1.5 text-center text-xs leading-tight whitespace-nowrap text-paper opacity-0 group-hover:opacity-100 group-focus:opacity-100",
                    i < 3 && "left-0",
                    i > 8 && "right-0",
                  )}
                  style={{ bottom: `${(value / (lines * step)) * 100}%` }}
                >
                  <span className="block text-sm font-extrabold">
                    {format(value)}
                  </span>
                  <span className="block first-letter:uppercase">
                    {name(month, { month: "long", year: "numeric" })}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <div
        aria-hidden
        className="mt-2 flex pl-6 text-[0.6875rem] leading-tight font-bold text-soft"
      >
        {data.map(({ month }, i) => (
          <span key={month} className="flex-1 text-center">
            {/* Every other name on phones, where they would touch. */}
            <span className={cn(i % 2 === 1 && "max-sm:invisible")}>
              {name(month, { month: "short" }).slice(0, 3)}
            </span>
            {(i === 0 || month.endsWith("-01")) && (
              <span className="block">{month.slice(0, 4)}</span>
            )}
          </span>
        ))}
      </div>

      <details className="mt-3">
        <summary className="w-fit cursor-pointer rounded-lg text-sm font-extrabold text-teal-dark">
          {t("table")}
        </summary>
        <table className="mt-2 w-full text-sm">
          <thead className="sr-only">
            <tr>
              <th scope="col">{t("month")}</th>
              <th scope="col">{title}</th>
            </tr>
          </thead>
          <tbody>
            {data.map(({ month, value }) => (
              <tr key={month} className="border-t-2 border-line">
                <th
                  scope="row"
                  className="py-1.5 text-left font-bold first-letter:uppercase"
                >
                  {name(month, { month: "long", year: "numeric" })}
                </th>
                <td className="py-1.5 text-right font-extrabold tabular-nums">
                  {format(value)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
