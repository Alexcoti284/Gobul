import { Pencil, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getFormatter, getTimeZone, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { deleteTripAction } from "@/actions/trips";
import { Author } from "@/components/author";
import { BackLink } from "@/components/back-link";
import { CatchCard } from "@/components/catch-card";
import { ConfirmDelete } from "@/components/confirm-delete";
import { Duration, NotLogged } from "@/components/measures";
import { Scenery } from "@/components/place";
import { Reactions } from "@/components/reactions";
import { SpotName } from "@/components/spot-name";
import { Button } from "@/components/ui/button";
import { listCatches } from "@/db/queries/catches";
import { getStreak } from "@/db/queries/rewards";
import { getTrip } from "@/db/queries/trips";
import { requireUser } from "@/lib/auth";
import { isId } from "@/lib/validation";

import { ActiveTrip } from "./active-trip";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("trip"))("one") };
}

export default async function TripPage({ params }: PageProps<"/trips/[id]">) {
  const user = await requireUser();
  const { id } = await params;
  const trip = isId(id) && (await getTrip(user.id, id));
  if (!trip) notFound();

  const t = await getTranslations();
  const format = await getFormatter();
  const caught = await listCatches(user.id, { tripId: id }, { limit: 200 });
  const { weeks } = await getStreak(user.id, user.id, await getTimeZone());

  return (
    <div className="mx-auto w-full max-w-2xl lg:max-w-none">
      {trip.isMine ? (
        <BackLink href="/trips">{t("trip.title")}</BackLink>
      ) : (
        <Author user={trip.user} />
      )}

      <h1 className="mt-3 text-3xl first-letter:uppercase lg:text-4xl">
        {format.dateTime(trip.startedAt, { dateStyle: "full" })}
      </h1>

      {trip.isMine && <ActiveTrip trip={trip} catches={caught} weeks={weeks} />}

      <div className="gap-8 lg:grid lg:grid-cols-[20rem_minmax(0,1fr)] lg:items-start xl:grid-cols-[24rem_minmax(0,1fr)]">
        <div className="lg:sticky lg:top-10">
          <div className="mt-6 overflow-hidden card">
            {trip.endedAt && (
              <div className="relative h-36">
                <Scenery name="bay" />
              </div>
            )}
            <dl>
              <Row label={t("trip.startedAt")}>
                {format.dateTime(trip.startedAt, { timeStyle: "short" })}
              </Row>
              {trip.endedAt && (
                <Row label={t("trip.duration")}>
                  <Duration from={trip.startedAt} to={trip.endedAt} />
                </Row>
              )}
              <Row label={t("trip.spot")}>
                <SpotName spot={trip.spot} link />
              </Row>
              <Row label={t("trip.modality")}>
                {trip.modality ? t(`modality.${trip.modality}`) : <NotLogged />}
              </Row>
              <Row label={t("trip.gear")}>
                {trip.gear.length > 0 ? (
                  <ul>
                    {trip.gear.map((item) => (
                      <li key={item.id}>
                        {[item.name, item.brand].filter(Boolean).join(" · ")}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <NotLogged />
                )}
              </Row>
              <Row label={t("trip.notes")} wide={!!trip.notes}>
                {trip.notes ? (
                  <span className="font-medium whitespace-pre-line">
                    {trip.notes}
                  </span>
                ) : (
                  <NotLogged />
                )}
              </Row>
            </dl>
          </div>

          {trip.isMine && (
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <Button variant="secondary" size="sm" asChild>
                <Link href={`/trips/${id}/edit`}>
                  <Pencil aria-hidden />
                  {t("common.edit")}
                </Link>
              </Button>
              <ConfirmDelete
                label={t("trip.delete")}
                title={t("trip.deleteTitle")}
                text={t("trip.deleteText")}
                action={deleteTripAction.bind(null, id)}
              />
            </div>
          )}
        </div>

        <div className="min-w-0">
          <section className="mt-10 lg:mt-6">
            <div className="flex min-h-11 items-center justify-between gap-4">
              <h2 className="text-2xl">{t("trip.catches")}</h2>
              {trip.isMine && trip.endedAt && (
                <Button variant="secondary" size="sm" asChild>
                  <Link href={`/log/catch?trip=${id}`}>
                    <Plus aria-hidden strokeWidth={3} />
                    {t("common.add")}
                  </Link>
                </Button>
              )}
            </div>
            {caught.length > 0 ? (
              <ul className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
                {caught.map((item) => (
                  <li key={item.id}>
                    <CatchCard catch={item} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-soft">
                {trip.isMine
                  ? t("trip.noCatchesText")
                  : t("trip.noCatchesTitle")}
              </p>
            )}
          </section>
          {trip.isPublic && trip.endedAt && (
            <Reactions viewerId={user.id} target={{ type: "trip", id }} />
          )}
        </div>
      </div>
    </div>
  );
}

function Row({
  label,
  wide,
  children,
}: {
  label: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={`flex min-h-14 gap-x-6 gap-y-1 border-b-[1.5px] border-line px-4 py-3 last:border-0 ${wide ? "flex-col" : "items-center justify-between"}`}
    >
      <dt className="shrink-0 font-semibold text-soft">{label}</dt>
      <dd
        className={`min-w-0 font-bold break-words ${wide ? "" : "text-right"}`}
      >
        {children}
      </dd>
    </div>
  );
}
