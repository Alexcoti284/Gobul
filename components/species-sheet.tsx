import { Plus } from "lucide-react";
import Link from "next/link";
import { getFormatter, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { habitatOf, scientificName, type SpeciesId } from "@/data/catalog";
import { getSpeciesSummary } from "@/db/queries/bestiary";
import { listCatches } from "@/db/queries/catches";

import { CatchCard } from "./catch-card";
import { EmptyState } from "./empty-state";
import { Fact, Facts } from "./fact";
import { Length, Weight } from "./measures";
import { ShowMore } from "./show-more";
import { SpeciesScene } from "./species-scene";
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
    <article className="mt-2 grid grid-cols-1 items-center gap-x-10 md:grid-cols-[1.3fr_1fr] 2xl:grid-cols-[1fr_1.4fr]">
      <SpeciesScene
        id={speciesId}
        isCaught={summary.count > 0}
        className="h-60 lg:h-72 2xl:row-span-2 2xl:h-96"
      />
      <div className="mt-6 md:mt-0">
        <h1 className="text-4xl">{name}</h1>
        <p className="mt-1 text-lg text-soft italic">
          {scientificName(speciesId)}
        </p>
        <p className="mt-3 font-bold">
          {t(`bestiary.habitats.${habitatOf(speciesId)}`)}
        </p>
      </div>

      {!summary.first || !summary.last ? (
        <div className="md:col-span-2 2xl:col-span-1">
          <EmptyState
            act="gobul:empty"
            title={t("bestiary.missingTitle")}
            text={t(isMine ? "bestiary.missingText" : "bestiary.missingOther")}
          >
            {isMine && logCatch}
          </EmptyState>
        </div>
      ) : (
        <>
          <Facts className="mt-8 grid-cols-2 sm:grid-cols-12 md:col-span-2 2xl:col-span-1 2xl:mt-0 [&>div]:sm:col-span-3 [&>div:first-child]:max-sm:col-span-2 [&>div:nth-child(-n+3)]:sm:col-span-4">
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
          </Facts>

          <div className="col-span-full mt-10 mb-4 flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-2xl">{t("bestiary.allCatches")}</h2>
            {isMine && logCatch}
          </div>
          <ul className="col-span-full grid grid-cols-1 gap-4 md:grid-cols-2 lg:tiles-80">
            {list.slice(0, show).map((item) => (
              <li key={item.id}>
                <CatchCard catch={item} showSpecies={false} />
              </li>
            ))}
          </ul>
          {list.length > show && (
            <div className="col-span-full">
              <ShowMore href={`${path}?show=${show + PAGE}`} />
            </div>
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
      className="text-teal-dark underline underline-offset-4"
    >
      {children}
    </Link>
  );
}
