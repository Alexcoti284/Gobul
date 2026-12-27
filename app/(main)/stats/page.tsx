import type { Metadata } from "next";
import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";
import { getFormatter, getTimeZone, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { EmptyState } from "@/components/empty-state";
import { Fact, Facts } from "@/components/fact";
import { Length, NotLogged, Weight } from "@/components/measures";
import { MonthChart } from "@/components/month-chart";
import { PageHeader } from "@/components/page-header";
import { SpeciesArt } from "@/components/species-art";
import { Tabs } from "@/components/tabs";
import { Button } from "@/components/ui/button";
import { getStats, type Stats } from "@/db/queries/stats";
import { requireUser } from "@/lib/auth";

const TOP = 8;

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("stats"))("title") };
}

export default async function StatsPage({ searchParams }: PageProps<"/stats">) {
  const user = await requireUser();
  const t = await getTranslations();
  const format = await getFormatter();
  const { year: requested } = await searchParams;
  const year =
    typeof requested === "string" && /^\d{4}$/.test(requested)
      ? requested
      : undefined;
  const stats = await getStats(user.id, await getTimeZone(), year);
  const hours = (minutes: number) =>
    t("units.hours", {
      hours: format.number(minutes / 60, {
        maximumFractionDigits: minutes < 6000 ? 1 : 0,
      }),
    });
  const catchCount = (count: number) => t("units.catches", { count });
  const header = <PageHeader act="gobul:idle" title={t("stats.title")} />;

  if (stats.years.length === 0) {
    return (
      <>
        {header}
        <EmptyState
          act="candil:empty"
          title={t("stats.emptyTitle")}
          text={t("stats.emptyText")}
        >
          <Button size="lg" asChild>
            <Link href="/log">{t("nav.log")}</Link>
          </Button>
        </EmptyState>
      </>
    );
  }

  const measured = stats.species.filter(
    ({ longest, heaviest }) => longest !== null || heaviest !== null,
  );
  return (
    <>
      {header}
      {stats.years.length > 1 && (
        <div className="mt-6">
          <Tabs
            label={t("stats.period")}
            tabs={[
              { href: "/stats", label: t("stats.always"), active: !year },
              ...stats.years.map((y) => ({
                href: `/stats?year=${y}`,
                label: y,
                active: y === year,
              })),
            ]}
          />
        </div>
      )}

      <Facts className="mt-5 grid-cols-2 lg:grid-cols-4">
        <Fact label={t("trip.title")}>{format.number(stats.trips)}</Fact>
        <Fact label={t("stats.hours")}>{hours(stats.minutes)}</Fact>
        <Fact label={t("trip.catches")}>{format.number(stats.catches)}</Fact>
        <Fact label={t("trip.speciesCount")}>
          {format.number(stats.species.length)}
        </Fact>
      </Facts>

      <Section title={year ? t("stats.inYear", { year }) : t("stats.lastYear")}>
        <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
          <MonthChart
            title={t("stats.catchesPerMonth")}
            tone="teal"
            data={stats.months.map(({ month, catches }) => ({
              month,
              value: catches,
            }))}
            format={catchCount}
          />
          <MonthChart
            title={t("stats.hoursPerMonth")}
            tone="sea"
            data={stats.months.map(({ month, minutes }) => ({
              month,
              value: minutes / 60,
            }))}
            format={(value) => hours(value * 60)}
          />
        </div>
      </Section>

      <div className="grid grid-cols-1 gap-x-10 xl:grid-cols-2">
        {stats.species.length > 0 && (
          <Section title={t("stats.bySpecies")}>
            <SpeciesBars
              species={stats.species.slice(0, TOP)}
              highest={stats.species[0].count}
            />
            {stats.species.length > TOP && (
              <details className="mt-3">
                <summary className="w-fit cursor-pointer rounded-lg font-extrabold text-teal-dark">
                  {t("stats.more", { count: stats.species.length - TOP })}
                </summary>
                <SpeciesBars
                  species={stats.species.slice(TOP)}
                  highest={stats.species[0].count}
                />
              </details>
            )}
          </Section>
        )}

        {stats.species.length > 0 && (
          <Section title={t("stats.records")}>
            {measured.length === 0 ? (
              <p className="text-soft">{t("stats.noRecords")}</p>
            ) : (
              <div className="card overflow-hidden">
                <Records species={measured.slice(0, TOP)} />
                {measured.length > TOP && (
                  <details className="border-t-2 border-line">
                    <summary className="cursor-pointer px-4 py-3 font-extrabold text-teal-dark">
                      {t("stats.more", { count: measured.length - TOP })}
                    </summary>
                    <Records species={measured.slice(TOP)} />
                  </details>
                )}
              </div>
            )}
          </Section>
        )}
      </div>
    </>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10 min-w-0">
      <h2 className="mb-4 text-2xl">{title}</h2>
      {children}
    </section>
  );
}

// Its columns do not depend on what they hold: there can be two in a row.
function Records({ species }: { species: Stats["species"] }) {
  const t = useTranslations();
  return (
    <table className="w-full table-fixed text-left text-sm sm:text-base">
      <thead className="bg-mist text-sm text-soft">
        <tr>
          <th scope="col" className="px-4 py-3 font-bold">
            {t("catch.species")}
          </th>
          <th scope="col" className="w-[32%] py-3 pr-3 font-bold">
            {t("catch.length")}
          </th>
          <th scope="col" className="w-[32%] py-3 pr-3 font-bold">
            {t("catch.weight")}
          </th>
        </tr>
      </thead>
      <tbody>
        {species.map((row) => (
          <tr key={row.id} className="border-t-2 border-line">
            <th scope="row" className="px-4 py-3 font-extrabold">
              {t(`species.${row.id}`)}
            </th>
            <td className="py-3 pr-3">
              <Record catchId={row.longestId}>
                <Length mm={row.longest} />
              </Record>
            </td>
            <td className="py-3 pr-3">
              <Record catchId={row.heaviestId}>
                <Weight grams={row.heaviest} />
              </Record>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Record({
  catchId,
  children,
}: {
  catchId: string | null;
  children: ReactNode;
}) {
  if (!catchId) return <NotLogged />;
  return (
    <Link
      href={`/catches/${catchId}`}
      className="font-bold text-teal-dark underline underline-offset-4"
    >
      {children}
    </Link>
  );
}

function SpeciesBars({
  species,
  highest,
}: {
  species: Stats["species"];
  highest: number;
}) {
  const t = useTranslations();
  const format = useFormatter();
  return (
    <ul className="flex flex-col gap-1">
      {species.map(({ id, count }) => (
        <li key={id}>
          <Link
            href={`/bestiary/${id}`}
            className="-mx-2 flex items-center gap-3 rounded-2xl px-2 py-1.5 hover:bg-mist"
          >
            <span className="flex h-12 w-15 shrink-0 items-center rounded-ink border-2 border-pen bg-teal-2 p-1">
              <SpeciesArt id={id} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-bold">{t(`species.${id}`)}</span>
              <span className="mt-1 flex items-center gap-2">
                <span
                  className="h-4 rounded-r-md border-2 border-l-0 border-pen bg-teal"
                  style={{ width: `${(count / highest) * 85}%` }}
                />
                <span aria-hidden className="text-sm font-extrabold">
                  {format.number(count)}
                </span>
                <span className="sr-only">{t("units.catches", { count })}</span>
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
