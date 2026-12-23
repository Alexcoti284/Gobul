import { Plus } from "lucide-react";
import Link from "next/link";
import { getFormatter, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { habitatOf, scientificName, type SpeciesId } from "@/data/catalog";
import { getSpeciesSummary } from "@/db/queries/bestiary";
import { listCatches } from "@/db/queries/catches";

import { CatchCard } from "./catch-card";
import { EmptyState } from "./empty-state";
import { Fact } from "./fact";
import { Length, Weight } from "./measures";
import { ShowMore } from "./show-more";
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
      <div className="mt-2 grid items-center gap-6 sm:grid-cols-[1.2fr_1fr] lg:grid-cols-[25rem_1fr] lg:gap-10">
        <div
          className={`flex aspect-3/2 items-center justify-center pebble p-6 ${summary.count > 0 ? "bg-turquoise-2" : "bg-sea-1"}`}
        >
          <SpeciesArt
            id={speciesId}
            silhouette={summary.count === 0}
            className="w-75"
          />
        </div>
        <div className="text-center sm:text-left">
          <h1 className="text-4xl lg:text-5xl">{name}</h1>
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
              note={
                summary.longest?.source === "photo"
                  ? t("catch.lengthEstimated")
                  : undefined
              }
            >
              <Record catchId={summary.longest?.catchId}>
                <Length mm={summary.longest?.value ?? null} />
              </Record>
            </Fact>
            <Fact label={t("bestiary.heaviest")}>
              <Record catchId={summary.heaviest?.catchId}>
                <Weight grams={summary.heaviest?.value ?? null} />
              </Record>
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
          <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {list.slice(0, show).map((item) => (
              <li key={item.id}>
                <CatchCard catch={item} showSpecies={false} />
              </li>
            ))}
          </ul>
          {list.length > show && (
            <ShowMore href={`${path}?show=${show + PAGE}`} />
          )}
        </>
      )}
    </article>
  );
}

// Links a record to the catch that holds it, if there is one.
function Record({
  catchId,
  children,
}: {
  catchId?: string;
  children: ReactNode;
}) {
  if (!catchId) return children;
  return (
    <Link
      href={`/catches/${catchId}`}
      className="text-turquoise-dark underline underline-offset-4"
    >
      {children}
    </Link>
  );
}
