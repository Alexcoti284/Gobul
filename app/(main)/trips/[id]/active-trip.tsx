"use client";

import { Fish } from "lucide-react";
import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";

import { finishTripAction } from "@/actions/trips";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { Mascot } from "@/components/mascot";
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

type ActiveTripProps = { trip: TripDetail; catches: CatchSummary[] };

export function ActiveTrip({ trip, catches }: ActiveTripProps) {
  const t = useTranslations();
  const format = useFormatter();
  const [open, setOpen] = useState(false);
  const [forgotten, setForgotten] = useState(false);
  const count = catches.length;
  const species = new Set(catches.map(({ speciesId }) => speciesId)).size;

  return (
    <>
      {!trip.endedAt && (
        <section className="mt-6 rounded-3xl bg-turquoise p-5 text-center text-deep">
          <h2 className="font-sans text-base font-extrabold">
            {t("trip.inProgress")}
          </h2>
          <p className="font-display text-5xl font-semibold">
            <Timer since={trip.startedAt} />
          </p>
          <div className="mt-5 flex flex-col gap-4 sm:flex-row">
            <Button
              variant="secondary"
              size="lg"
              className="border-0 [--edge:var(--color-turquoise-edge)] sm:flex-1"
              asChild
            >
              <Link href={`/log/catch?trip=${trip.id}`}>
                <Fish aria-hidden />
                {t("trip.addCatch")}
              </Link>
            </Button>
            <Button
              variant="sea"
              size="lg"
              className="sm:flex-1"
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
              <Mascot
                gesture={count > 0 ? "jump" : "nod"}
                then={count > 0 ? "cheer" : "idle"}
                className="-mt-12 size-42"
              />
            }
          >
            <div className="flex gap-3">
              <ResultCard tone="turquoise" label={t("trip.duration")}>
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
                <summary className="mb-3 cursor-pointer rounded-lg font-extrabold text-turquoise-dark">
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
