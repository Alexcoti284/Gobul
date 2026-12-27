"use client";

import { ArrowLeft, Plus, Ruler } from "lucide-react";
import type { Route } from "next";
import { useRouter, useSearchParams } from "next/navigation";
import { useFormatter, useTimeZone, useTranslations } from "next-intl";
import {
  useState,
  useSyncExternalStore,
  useTransition,
  type FormEvent,
  type ReactNode,
} from "react";
import { toast } from "sonner";

import { createCatchAction } from "@/actions/catches";
import { inputClass } from "@/components/ui/input";
import { SpotDialog } from "@/components/map/spot-dialog";
import { MeasureDialog } from "@/components/measure/measure-dialog";
import { PhotoButton } from "@/components/photo-button";
import { Pill, PillGroup } from "@/components/pill";
import { Switch } from "@/components/switch";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DateTimeInput } from "@/components/ui/date-time";
import { Asks } from "@/components/wizard/asks";
import { ExitDialog } from "@/components/wizard/exit-dialog";
import { WizardFooter } from "@/components/wizard/footer";
import { WizardHeader } from "@/components/wizard/header";
import { OptionCard } from "@/components/wizard/option-card";
import type { LengthSource, SpeciesId } from "@/data/catalog";
import type { Who } from "@/data/characters";
import type { Result } from "@/lib/action";
import type { ErrorCode } from "@/lib/errors";
import { fromLocalInput, toLocalInput } from "@/lib/dates";
import { parseDecimal } from "@/lib/decimal";
import { focusOnMount } from "@/lib/focus";
import { cn } from "@/lib/utils";

import { CatchDone } from "./catch-done";
import { SpeciesPicker } from "./species-picker";

type CatchWizardProps = {
  trip: { id: string; startedAt: Date; active: boolean } | null;
  species: SpeciesId | ""; // already chosen when coming from its page
  spots: { id: string; name: string }[];
  counts: Partial<Record<SpeciesId, number>>;
  baits: string[];
};

type Step =
  | "species"
  | "photo"
  | "length"
  | "weight"
  | "bait"
  | "when"
  | "where"
  | "finish";

// Which screen can fix each field the server may reject.
const stepOf: Record<string, Step> = {
  speciesId: "species",
  photo: "photo",
  length: "length",
  weight: "weight",
  bait: "bait",
  caughtAt: "when",
  spotId: "where",
};

export type SavedCatch = Extract<
  Awaited<ReturnType<typeof createCatchAction>>,
  { ok: true }
>["data"];

export function CatchWizard(props: CatchWizardProps) {
  // Starting again is just a new wizard.
  const [round, setRound] = useState(0);
  return <Steps key={round} {...props} onAgain={() => setRound(round + 1)} />;
}

function Steps({
  trip,
  species,
  spots,
  counts,
  baits,
  onAgain,
}: CatchWizardProps & { onAgain: () => void }) {
  const t = useTranslations();
  const format = useFormatter();
  const timeZone = useTimeZone();
  const router = useRouter();

  const [draft, setDraft] = useState(() => ({
    // Lets the server recognise the same catch if it has to be sent twice.
    id: Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
      byte.toString(16).padStart(2, "0"),
    ).join(""),
    speciesId: species,
    photo: null as { file: File; url: string } | null,
    length: "",
    lengthSource: "manual" as LengthSource,
    weight: "",
    bait: "",
    isNow: !trip || trip.active,
    caughtAt: trip ? toLocalInput(trip.startedAt, timeZone) : "",
    spotId: "",
    released: "",
    isPublic: true,
  }));
  const change = (changes: Partial<typeof draft>) => {
    setDraft((draft) => ({ ...draft, ...changes }));
    setError(undefined);
  };

  const [error, setError] = useState<ErrorCode>();
  const [saved, setSaved] = useState<SavedCatch>();
  const [exiting, setExiting] = useState(false);
  const [pending, startTransition] = useTransition();

  // Inside a trip there is no need to ask where, nor when if it is happening.
  const steps: Step[] = [
    "species",
    "photo",
    "length",
    "weight",
    "bait",
    ...(trip?.active ? [] : ["when" as const]),
    ...(trip ? [] : ["where" as const]),
    "finish",
  ];

  // The step lives in the address, so the phone's back gesture goes one step
  // back instead of throwing everything away.
  const requested = steps.indexOf(useSearchParams().get("step") as Step);
  const index = draft.speciesId ? Math.max(0, requested) : 0;
  const step = steps[index];
  const goTo = (next: Step) =>
    window.history.pushState(
      null,
      "",
      `?${new URLSearchParams({ ...(trip && { trip: trip.id }), step: next })}`,
    );

  const problem: ErrorCode | undefined =
    step === "species" && !draft.speciesId
      ? "speciesRequired"
      : step === "length" && draft.length && !(parseDecimal(draft.length) > 0)
        ? "lengthInvalid"
        : step === "weight" && draft.weight && !(parseDecimal(draft.weight) > 0)
          ? "weightInvalid"
          : step === "when" && !draft.isNow && !draft.caughtAt
            ? "dateInvalid"
            : undefined;

  const isEmpty =
    (step === "photo" && !draft.photo) ||
    (step === "length" && !draft.length) ||
    (step === "weight" && !draft.weight) ||
    (step === "bait" && !draft.bait) ||
    (step === "where" && !draft.spotId);

  function next(event: FormEvent) {
    event.preventDefault();
    if (problem) setError(problem);
    else if (step === "finish") save();
    else goTo(steps[index + 1]);
  }

  function save() {
    if (problem) return setError(problem);
    const data = new FormData();
    const { photo, isNow, caughtAt, isPublic, ...fields } = draft;
    for (const [name, value] of Object.entries(fields)) data.set(name, value);
    data.set(
      "caughtAt",
      isNow ? new Date().toISOString() : fromLocalInput(caughtAt),
    );
    data.set("isPublic", isPublic ? "on" : "");
    if (trip) data.set("tripId", trip.id);
    if (photo) data.set("photo", photo.file);

    startTransition(async () => {
      const result: Result<SavedCatch> = await createCatchAction(data);
      if (result.ok) return setSaved(result.data);
      const [field, code] = Object.entries(result.fields ?? {})[0] ?? [];
      if (field && steps.includes(stepOf[field])) {
        goTo(stepOf[field]);
        setError(code);
      } else {
        toast.error(t(`errors.${code ?? result.error}`));
      }
    });
  }

  if (saved && draft.speciesId) {
    return (
      <CatchDone
        saved={saved}
        speciesId={draft.speciesId}
        length={draft.length}
        weight={draft.weight}
        tripId={trip?.id}
        onAgain={() => {
          router.replace(trip ? `/log/catch?trip=${trip.id}` : "/log/catch");
          onAgain();
        }}
      />
    );
  }

  const canSaveNow = index > 0 && step !== "finish";
  const exitHref = (trip ? `/trips/${trip.id}` : "/feed") as Route;
  return (
    <form onSubmit={next} noValidate className="flex flex-1 flex-col">
      <WizardHeader
        step={index + 1}
        steps={steps.length}
        onExit={() =>
          draft.speciesId ? setExiting(true) : router.push(exitHref)
        }
      />
      <ExitDialog
        open={exiting}
        onOpenChange={setExiting}
        exitHref={exitHref}
      />

      <main
        className={cn(
          "mx-auto flex w-full max-w-xl flex-1 flex-col px-4 py-6 lg:py-8",
          step === "species"
            ? "lg:max-w-page lg:px-10"
            : "lg:max-w-3xl lg:justify-center lg:pb-16",
        )}
      >
        {error && <Alert className="mb-5">{t(`errors.${error}`)}</Alert>}

        {step === "species" && (
          <Screen
            title={t("catchWizard.speciesTitle")}
            answer={draft.speciesId}
          >
            <SpeciesPicker
              counts={counts}
              value={draft.speciesId}
              onChange={(speciesId) => change({ speciesId })}
            />
          </Screen>
        )}

        {step === "photo" && (
          <Screen
            title={t("catchWizard.photoTitle")}
            text={t("catchWizard.photoText")}
            answer={draft.photo?.url}
          >
            {draft.photo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={draft.photo.url}
                alt={t("catch.photo")}
                className="mb-6 max-h-[45vh] w-full rounded-sheet border-2 border-pen bg-mist object-contain"
              />
            )}
            <div className="flex flex-wrap justify-center gap-4">
              <PhotoButton
                size="lg"
                onPhoto={(file) =>
                  change({ photo: { file, url: URL.createObjectURL(file) } })
                }
              >
                {t(draft.photo ? "catch.changePhoto" : "catch.addPhoto")}
              </PhotoButton>
              {draft.photo && (
                <Button
                  size="lg"
                  variant="ghost"
                  onClick={() => change({ photo: null })}
                >
                  {t("catch.removePhoto")}
                </Button>
              )}
            </div>
          </Screen>
        )}

        {step === "length" && (
          <Screen
            title={t("catchWizard.lengthTitle")}
            text={t("catchWizard.lengthText")}
            answer={draft.lengthSource === "photo" ? draft.length : undefined}
            focusTitle={false}
          >
            <BigNumber
              label={t("catch.lengthCm")}
              unit="cm"
              value={draft.length}
              onChange={(length) => change({ length, lengthSource: "manual" })}
            />
            {draft.lengthSource === "photo" && (
              <p className="mt-4 text-center font-bold text-pretty text-soft">
                {t("measure.note")}
              </p>
            )}
            <div className="mt-7 flex justify-center">
              <MeasureDialog
                photo={draft.photo?.url}
                onMeasure={(millimetres) =>
                  change({
                    length: format.number(millimetres / 10, {
                      useGrouping: false,
                      maximumFractionDigits: 1,
                    }),
                    lengthSource: "photo",
                  })
                }
              >
                <Button variant="secondary">
                  <Ruler aria-hidden />
                  {t("measure.open")}
                </Button>
              </MeasureDialog>
            </div>
          </Screen>
        )}

        {step === "weight" && (
          <Screen
            title={t("catchWizard.weightTitle")}
            text={t("catchWizard.weightText")}
            focusTitle={false}
          >
            <BigNumber
              label={t("catch.weightKg")}
              unit="kg"
              value={draft.weight}
              onChange={(weight) => change({ weight })}
            />
          </Screen>
        )}

        {step === "bait" && (
          <Screen title={t("catchWizard.baitTitle")} focusTitle={false}>
            <input
              ref={focusOnMount}
              value={draft.bait}
              onChange={(event) => change({ bait: event.target.value })}
              aria-label={t("catch.bait")}
              maxLength={80}
              className={inputClass}
            />
            {baits.length > 0 && (
              <div className="mt-6">
                <PillGroup legend={t("catchWizard.baitRecent")}>
                  {baits.map((bait) => (
                    <Pill
                      key={bait}
                      type="radio"
                      name="bait"
                      checked={draft.bait === bait}
                      onChange={() => change({ bait })}
                    >
                      {bait}
                    </Pill>
                  ))}
                </PillGroup>
              </div>
            )}
          </Screen>
        )}

        {step === "when" && (
          <Screen who="rumbo" title={t("catchWizard.whenTitle")}>
            <div className="flex flex-col gap-5">
              {!trip && (
                <>
                  <OptionCard
                    name="when"
                    checked={draft.isNow}
                    onChange={() => change({ isNow: true })}
                  >
                    {t("catchWizard.now")}
                  </OptionCard>
                  <OptionCard
                    name="when"
                    checked={!draft.isNow}
                    onChange={() =>
                      change({
                        isNow: false,
                        caughtAt: draft.caughtAt || toLocalInput(new Date()),
                      })
                    }
                  >
                    {t("catchWizard.other")}
                  </OptionCard>
                </>
              )}
              {!draft.isNow && (
                <div>
                  <label
                    htmlFor="caughtAt"
                    className="mb-1.5 block font-extrabold"
                  >
                    {t("catchWizard.dateLabel")}
                  </label>
                  <DateTimeInput
                    id="caughtAt"
                    value={draft.caughtAt}
                    onChange={(event) =>
                      change({ caughtAt: event.target.value })
                    }
                  />
                </div>
              )}
            </div>
          </Screen>
        )}

        {step === "where" && (
          <Screen
            who="candil"
            title={t("catchWizard.whereTitle")}
            text={t("catchWizard.whereText")}
            answer={draft.spotId}
          >
            {spots.length > 0 && (
              <div className="mb-6 flex flex-col gap-4">
                {[{ id: "", name: t("catchWizard.noSpot") }, ...spots].map(
                  (spot) => (
                    <OptionCard
                      key={spot.id}
                      name="spot"
                      checked={draft.spotId === spot.id}
                      onChange={() => change({ spotId: spot.id })}
                    >
                      <span className="min-w-0 break-words">{spot.name}</span>
                    </OptionCard>
                  ),
                )}
              </div>
            )}
            <SpotDialog onSaved={(spotId) => change({ spotId })}>
              <Button variant="secondary">
                <Plus aria-hidden strokeWidth={3} />
                {t("spots.new")}
              </Button>
            </SpotDialog>
          </Screen>
        )}

        {step === "finish" && (
          <Screen title={t("catchWizard.finishTitle")} answer={draft.released}>
            <div className="flex flex-col gap-5">
              {(["yes", "no"] as const).map((value) => (
                <OptionCard
                  key={value}
                  name="released"
                  checked={draft.released === value}
                  onChange={() => change({ released: value })}
                >
                  {t(
                    value === "yes"
                      ? "catchWizard.released"
                      : "catchWizard.kept",
                  )}
                </OptionCard>
              ))}
            </div>
            <div className="mt-8">
              <Switch
                name="isPublic"
                label={t("catch.public")}
                hint={t("catch.publicText")}
                checked={draft.isPublic}
                onChange={(event) => change({ isPublic: event.target.checked })}
              />
            </div>
          </Screen>
        )}
      </main>

      <WizardFooter>
        {index > 0 && (
          <Button
            variant="secondary"
            size="icon"
            className="mr-auto size-14"
            aria-label={t("wizard.back")}
            onClick={() => window.history.back()}
          >
            <ArrowLeft aria-hidden />
          </Button>
        )}
        {canSaveNow && (
          <Button
            variant="secondary"
            size="lg"
            className="px-4"
            disabled={pending}
            onClick={save}
          >
            {t("wizard.saveNow")}
          </Button>
        )}
        <Button
          type="submit"
          size="lg"
          className="min-w-0 flex-1 px-3 sm:max-w-56"
          disabled={pending || (step === "species" && !draft.speciesId)}
        >
          {pending
            ? t("common.saving")
            : step === "finish"
              ? t("catchWizard.save")
              : t(isEmpty ? "wizard.skip" : "wizard.next")}
        </Button>
      </WizardFooter>
    </form>
  );
}

const never = () => () => {};

function Screen({
  title,
  text,
  who,
  answer,
  focusTitle = true,
  children,
}: {
  title: string;
  text?: string;
  who?: Who;
  answer?: string;
  focusTitle?: boolean;
  children: ReactNode;
}) {
  // The one that comes with the page takes no focus: by the time it can, someone
  // with a slow phone may be going down the list.
  const isNew = useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
  const [takesFocus] = useState(isNew && focusTitle);

  return (
    <div className="animate-pop">
      <Asks who={who} answer={answer}>
        <h1
          ref={takesFocus ? focusOnMount : undefined}
          tabIndex={-1}
          className="text-2xl outline-none sm:text-3xl"
        >
          {title}
        </h1>
        {text && <p className="mt-1 text-pretty text-soft">{text}</p>}
      </Asks>
      <div className="mt-3">{children}</div>
    </div>
  );
}

function BigNumber({
  label,
  unit,
  value,
  onChange,
}: {
  label: string;
  unit: "cm" | "kg";
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex items-baseline justify-center gap-3 pt-4">
      <input
        ref={focusOnMount}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={label}
        inputMode="decimal"
        autoComplete="off"
        maxLength={8}
        className="w-44 inked bg-card py-4 text-center font-display text-5xl font-semibold"
      />
      <span className="font-display text-3xl font-semibold text-soft">
        {unit}
      </span>
    </div>
  );
}
