import { Plus } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { getFormatter, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { habitatOf, scientificName, type SpeciesId } from "@/data/catalog";
import { getSpeciesSummary } from "@/db/queries/bestiary";
import { listCatches } from "@/db/queries/catches";

import { CatchCard } from "./catch-card";
import { EmptyState } from "./empty-state";
import { Length, Weight } from "./measures";
import { SpeciesArt } from "./species-art";
import { Button } from "./ui/button";

const PAGE = 40;

type SpeciesSheetProps = {
  viewerId: string;
  ownerId: string;
  speciesId: SpeciesId;
  show?: string | string[];
  path: string;
};

export async function SpeciesSheet({
  viewerId,
  ownerId,
  speciesId,
  show: requested,
  path,
}: SpeciesSheetProps) {
  const t = await getTranslations();
  const format = await getFormatter();
  const isMine = viewerId === ownerId;
  const name = t(`species.${speciesId}`);
  const summary = await getSpeciesSummary(viewerId, ownerId, speciesId);

  const show = Math.min(Number(requested) || PAGE, 1000);
  const list = await listCatches(
    viewerId,
    { ownerId, speciesId },
    { limit: show + 1 },
  );
  const date = (value: Date) => format.dateTime(value, { dateStyle: "medium" });
  const logCatch = (
    <Button asChild>
      <Link href={`/log/catch?species=${speciesId}`}>
        <Plus aria-hidden strokeWidth={3} />
        {t("trip.addCatch")}
      </Link>
    </Button>
  );

  return (
    <article>
      <div className="mt-2 grid items-center gap-6 sm:grid-cols-[1.2fr_1fr]">
        <div
          className={`pebble p-6 sm:p-8 ${summary.count > 0 ? "bg-turquoise-2" : "bg-sea-1"}`}
        >
          <SpeciesArt id={speciesId} silhouette={summary.count === 0} />
        </div>
        <div className="text-center sm:text-left">
          <h1 className="text-4xl">{name}</h1>
          <p className="mt-1 text-lg text-soft italic">
            {scientificName(speciesId)}
          </p>
          <p className="mt-3 inline-block rounded-full bg-sand-2 px-3 py-1 text-sm font-extrabold">
            {t(`bestiary.habitats.${habitatOf(speciesId)}`)}
          </p>
        </div>
      </div>

      {!summary.first || !summary.last ? (
        <EmptyState
          title={t("bestiary.missingTitle")}
          text={t(isMine ? "bestiary.missingText" : "bestiary.missingOther")}
        >
          {isMine && logCatch}
        </EmptyState>
      ) : (
        <>
          <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-12 [&>div]:sm:col-span-3 [&>div:first-child]:max-sm:col-span-2 [&>div:nth-child(-n+3)]:sm:col-span-4">
            <Fact label={t("bestiary.times")}>
              {format.number(summary.count)}
            </Fact>
            <Fact label={t("bestiary.first")}>{date(summary.first)}</Fact>
            <Fact label={t("bestiary.last")}>{date(summary.last)}</Fact>
            <Fact
              label={t("bestiary.longest")}
              record={summary.longest?.catchId}
              note={
                summary.longest?.source === "photo"
                  ? t("catch.lengthEstimated")
                  : undefined
              }
            >
              <Length mm={summary.longest?.value ?? null} />
            </Fact>
            <Fact
              label={t("bestiary.heaviest")}
              record={summary.heaviest?.catchId}
            >
              <Weight grams={summary.heaviest?.value ?? null} />
            </Fact>
            <Fact
              label={t("bestiary.averageLength")}
              note={t("bestiary.logged", {
                count: summary.measured,
                total: summary.count,
              })}
            >
              <Length
                mm={summary.measured > 0 ? summary.averageLength : null}
              />
            </Fact>
            <Fact
              label={t("bestiary.averageWeight")}
              note={t("bestiary.logged", {
                count: summary.weighed,
                total: summary.count,
              })}
            >
              <Weight
                grams={summary.weighed > 0 ? summary.averageWeight : null}
              />
            </Fact>
          </dl>

          <div className="mt-10 mb-4 flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-2xl">{t("bestiary.allCatches")}</h2>
            {isMine && logCatch}
          </div>
          <ul className="grid gap-4 md:grid-cols-2">
            {list.slice(0, show).map((item) => (
              <li key={item.id}>
                <CatchCard catch={item} showSpecies={false} />
              </li>
            ))}
          </ul>
          {list.length > show && (
            <Button
              variant="secondary"
              className="mx-auto mt-6 flex w-fit"
              asChild
            >
              <Link
                scroll={false}
                href={`${path}?show=${show + PAGE}` as Route}
              >
                {t("common.showMore")}
              </Link>
            </Button>
          )}
        </>
      )}
    </article>
  );
}

function Fact({
  label,
  note,
  record,
  children,
}: {
  label: string;
  note?: string;
  record?: string; // the catch that holds it
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col rounded-3xl border-2 border-sand-2 bg-white p-4">
      <dt className="text-sm font-bold text-soft">{label}</dt>
      <dd className="mt-1 font-display text-xl font-semibold">
        {record ? (
          <Link
            href={`/catches/${record}`}
            className="text-turquoise-dark underline underline-offset-4"
          >
            {children}
          </Link>
        ) : (
          children
        )}
        {note && (
          <span className="block font-sans text-xs font-semibold text-soft">
            {note}
          </span>
        )}
      </dd>
    </div>
  );
}
