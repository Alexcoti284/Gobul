"use client";

import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";

import { finishTripAction } from "@/actions/trips";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { Character } from "@/components/character";
import { CatchIcon } from "@/components/icons";
import { Lighthouse } from "@/components/lighthouse";
import { Duration } from "@/components/measures";
import { Switch } from "@/components/switch";
import { Timer } from "@/components/timer";
import { DurationFields, NotesField } from "@/components/trip-form";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent } from "@/components/ui/dialog";
import { ResultCard } from "@/components/wizard/result-card";
import type { CatchSummary } from "@/db/queries/catches";
import type { TripDetail } from "@/db/queries/trips";

// After this long, it was probably left running by mistake.
const FORGOTTEN = 16 * 3_600_000;

type ActiveTripProps = {
  trip: TripDetail;
  catches: CatchSummary[];
  weeks: number; // of the streak
};

export function ActiveTrip({ trip, catches, weeks }: ActiveTripProps) {
  const t = useTranslations();
  const format = useFormatter();
  const [open, setOpen] = useState(false);
  const [forgotten, setForgotten] = useState(false);
  const count = catches.length;
  const species = new Set(catches.map(({ speciesId }) => speciesId)).size;

  return (
    <>
      {!trip.endedAt && (
        <section className="mt-6 rounded-sheet border-2 border-deep bg-teal p-5 pb-7 text-deep lg:flex lg:items-end lg:gap-6 lg:px-8 lg:py-7">
          <div className="flex items-end justify-between gap-2 lg:flex-1 lg:flex-row-reverse lg:justify-end lg:gap-6">
            <div className="pb-3">
              <h2 className="font-sans text-base font-bold">
                {t("trip.inProgress")}
              </h2>
              <p className="font-display text-5xl font-semibold lg:text-7xl">
                <Timer since={trip.startedAt} />
              </p>
            </div>
            <Character act="rumbo:idle" className="-mr-3 size-36 lg:size-48" />
          </div>
          <div className="mt-3 flex flex-col gap-4 sm:flex-row lg:mb-3">
            <Button
              variant="secondary"
              size="lg"
              className="whitespace-nowrap [--pen:--theme(--color-deep)] sm:flex-1"
              asChild
            >
              <Link href={`/log/catch?trip=${trip.id}`}>
                <CatchIcon />
                {t("trip.addCatch")}
              </Link>
            </Button>
            <Button
              variant="dark"
              size="lg"
              className="whitespace-nowrap sm:flex-1"
              onClick={() => {
                setForgotten(Date.now() - trip.startedAt.getTime() > FORGOTTEN);
                setOpen(true);
              }}
            >
              {t("trip.finish")}
            </Button>
          </div>
        </section>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        {trip.endedAt ? (
          <DialogContent
            title={t(count > 0 ? "trip.doneTitle" : "trip.blankTitle")}
            description={count > 0 ? undefined : t("trip.blankText")}
            image={
              <Character
                act={count > 0 ? "rumbo:record" : "rumbo:catch"}
                className="-mt-2 size-44"
              />
            }
          >
            <div className="flex gap-3">
              <ResultCard tone="teal" label={t("trip.duration")}>
                <Duration from={trip.startedAt} to={trip.endedAt} />
              </ResultCard>
              {count > 0 && (
                <>
                  <ResultCard tone="coral" label={t("trip.catches")}>
                    {format.number(count)}
                  </ResultCard>
                  <ResultCard tone="sun" label={t("trip.speciesCount")}>
                    {format.number(species)}
                  </ResultCard>
                </>
              )}
            </div>
            {weeks > 0 && (
              <p className="mt-3 flex items-center justify-center gap-2 rounded-3xl bg-sun-1 px-4 py-2 font-display text-lg font-semibold text-sun-dark">
                <Lighthouse isLit className="size-10" />
                {format.number(weeks)} {t("streak.weeks", { count: weeks })}
              </p>
            )}
            <DialogClose asChild>
              <Button size="lg" className="mt-6 w-full">
                {t("trip.doneClose")}
              </Button>
            </DialogClose>
          </DialogContent>
        ) : (
          <DialogContent
            title={t("trip.finishTitle")}
            description={t("trip.finishText", { count })}
          >
            <ActionForm action={(data) => finishTripAction(trip.id, data)}>
              <NotesField defaultValue={trip.notes} />
              <Switch
                name="isPublic"
                label={t("trip.public")}
                defaultChecked={trip.isPublic}
              />
              <details open={forgotten}>
                <summary className="mb-3 cursor-pointer rounded-lg font-extrabold text-teal-dark">
                  {t("trip.fixDuration")}
                </summary>
                <DurationFields />
              </details>
              <SubmitButton>{t("trip.finish")}</SubmitButton>
            </ActionForm>
          </DialogContent>
        )}
      </Dialog>
    </>
  );
}
