"use client";

import { CreditCard, LoaderCircle, Printer } from "lucide-react";
import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { Character } from "@/components/character";
import { PhotoButton } from "@/components/photo-button";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import type { Point } from "@/lib/measure/geometry";
import {
  estimateLength,
  isTooTilted,
  type Reference,
} from "@/lib/measure/reference";
import type { Answer, Question } from "@/lib/measure/worker";

import { AdjustEnds } from "./adjust-ends";
import { MeasureArt } from "./measure-art";

type MeasureDialogProps = {
  photo?: string; // the address of the photo of the catch, if it has one
  onMeasure: (millimetres: number) => void;
  children: ReactNode; // the button that opens it
};

export function MeasureDialog({
  photo,
  onMeasure,
  children,
}: MeasureDialogProps) {
  const t = useTranslations("measure");
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent title={t("title")} fullScreen>
        <Measure
          catchPhoto={photo}
          onCancel={() => setOpen(false)}
          onMeasure={(millimetres) => {
            setOpen(false);
            onMeasure(millimetres);
          }}
        />
      </DialogContent>
    </Dialog>
  );
}

type State =
  | { step: "guide" | "failed" }
  | { step: "working" | "noReference" | "tilted"; url: string }
  | {
      step: "adjust";
      url: string;
      photo: HTMLCanvasElement;
      reference: Reference;
      ends: [Point, Point];
      isSearching: boolean; // still waiting for the proposal
    };

async function readPhoto(url: string) {
  const image = new Image();
  image.src = url;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  canvas.getContext("2d")!.drawImage(image, 0, 0);
  return canvas;
}

function Measure({
  catchPhoto,
  onCancel,
  onMeasure,
}: {
  catchPhoto?: string;
  onCancel: () => void;
  onMeasure: (millimetres: number) => void;
}) {
  const t = useTranslations("measure");
  const [state, setState] = useState<State>({ step: "guide" });
  const worker = useRef<Worker | null>(null);
  const lastId = useRef(0);

  function stopWorker() {
    worker.current?.terminate();
    worker.current = null;
  }
  useEffect(() => stopWorker, []);

  // Everything is done in this device: the photo is not sent anywhere.
  async function measure(url: string) {
    const id = ++lastId.current;
    const fail = () => {
      stopWorker();
      setState({ step: "failed" });
    };
    setState({ step: "working", url });
    try {
      const photo = await readPhoto(url);
      const { width, height } = photo;
      worker.current ??= new Worker("/measure/worker.js");
      worker.current.onerror = fail;
      worker.current.onmessage = ({ data }: MessageEvent<Answer>) => {
        if (data.id !== lastId.current) return; // about an earlier photo
        if ("failed" in data) return fail();
        if ("ends" in data) {
          // Whoever has already moved the points does not want them moved.
          return setState((state) =>
            state.step === "adjust" && state.isSearching
              ? { ...state, isSearching: false, ends: data.ends ?? state.ends }
              : state,
          );
        }
        const { reference } = data;
        if (!reference) return setState({ step: "noReference", url });
        if (isTooTilted(reference, photo)) {
          return setState({ step: "tilted", url });
        }
        const isWide = width > height;
        const at = (share: number) => ({
          x: width * (isWide ? share : 0.5),
          y: height * (isWide ? 0.5 : share),
        });
        setState({
          step: "adjust",
          url,
          photo,
          reference,
          ends: [at(0.2), at(0.8)],
          isSearching: true,
        });
      };
      const { data } = photo
        .getContext("2d")!
        .getImageData(0, 0, width, height);
      const question: Question = { id, data, width, height };
      worker.current.postMessage(question, [data.buffer]);
    } catch {
      fail();
    }
  }

  const takePhoto = (
    label: string,
    variant: "primary" | "secondary" = "primary",
  ) => (
    <PhotoButton
      size="lg"
      variant={variant}
      onPhoto={(file) => measure(URL.createObjectURL(file))}
    >
      {label}
    </PhotoButton>
  );

  if (state.step === "guide") {
    return (
      <Guide>
        {takePhoto(t("take"))}
        {catchPhoto && (
          <Button
            size="lg"
            variant="secondary"
            onClick={() => measure(catchPhoto)}
          >
            {t("useCatchPhoto")}
          </Button>
        )}
      </Guide>
    );
  }

  if (state.step === "working") {
    return (
      <div className="flex flex-col items-center gap-5 text-center">
        <PhotoPreview url={state.url} className="animate-pulse" />
        <p
          role="status"
          className="flex flex-col items-center gap-3 font-display text-2xl font-semibold text-balance"
        >
          <Character act="gobul:wait" className="size-24" />
          {t("searching")}
        </p>
        <p className="max-w-sm text-pretty text-soft">{t("download")}</p>
      </div>
    );
  }

  if (state.step === "adjust") {
    return (
      <Adjust
        state={state}
        onChange={(ends) => setState({ ...state, ends, isSearching: false })}
        onMeasure={onMeasure}
      >
        {takePhoto(t("another"), "secondary")}
      </Adjust>
    );
  }

  return (
    <div role="alert" className="flex flex-col items-center gap-5 text-center">
      {"url" in state ? (
        <PhotoPreview url={state.url} />
      ) : (
        <Character act="gobul:error" className="-mt-4 size-40" />
      )}
      <div>
        <h3 className="text-2xl">{t(`${state.step}Title`)}</h3>
        <p className="mx-auto mt-2 max-w-md text-pretty text-soft">
          {t(`${state.step}Text`)}
        </p>
      </div>
      {state.step === "noReference" && (
        <ul className="max-w-md list-disc space-y-1.5 pl-5 text-left text-pretty marker:text-teal">
          {(["tipWhole", "tipFlat", "tipAbove"] as const).map((tip) => (
            <li key={tip}>{t(tip)}</li>
          ))}
        </ul>
      )}
      <div className="flex w-full flex-col justify-center gap-4 sm:flex-row">
        {takePhoto(t("repeat"))}
        <Button size="lg" variant="secondary" onClick={onCancel}>
          {t("byHand")}
        </Button>
      </div>
    </div>
  );
}

function PhotoPreview({ url, className }: { url: string; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- it never leaves the phone
    <img
      src={url}
      alt=""
      className={`max-h-[38dvh] max-w-full rounded-sheet border-2 border-pen ${className ?? ""}`}
    />
  );
}

function Guide({ children }: { children: ReactNode }) {
  const t = useTranslations("measure");
  return (
    <div className="mx-auto flex max-w-lg flex-col gap-6">
      <MeasureArt />
      <ol className="list-decimal space-y-2 pl-6 font-bold text-pretty marker:font-extrabold marker:text-teal-dark">
        <li>{t("guideFish")}</li>
        <li>{t("guideReference")}</li>
        <li>{t("guidePhoto")}</li>
      </ol>
      <div className="flex flex-col gap-4">{children}</div>
      <div className="space-y-4 rounded-2xl bg-mist p-4 text-pretty">
        <p className="flex gap-3">
          <Printer
            aria-hidden
            className="mt-0.5 size-5 shrink-0 text-teal-dark"
          />
          <span>
            {t.rich("markerInfo", {
              link: (text) => (
                <Link
                  href="/marker"
                  target="_blank"
                  className="font-extrabold text-teal-dark underline underline-offset-4"
                >
                  {text}
                </Link>
              ),
            })}
          </span>
        </p>
        <p className="flex gap-3">
          <CreditCard
            aria-hidden
            className="mt-0.5 size-5 shrink-0 text-coral-dark"
          />
          <span>
            {t.rich("cardInfo", {
              strong: (text) => (
                <strong className="font-extrabold">{text}</strong>
              ),
            })}
          </span>
        </p>
      </div>
      <p className="text-sm font-bold text-pretty text-soft">{t("privacy")}</p>
    </div>
  );
}

function Adjust({
  state: { photo, url, reference, ends, isSearching },
  onChange,
  onMeasure,
  children,
}: {
  state: Extract<State, { step: "adjust" }>;
  onChange: (ends: [Point, Point]) => void;
  onMeasure: (millimetres: number) => void;
  children: ReactNode;
}) {
  const t = useTranslations("measure");
  const format = useFormatter();
  const estimate = estimateLength(reference, ends);
  const centimetres = (millimetres: number) =>
    format.number(millimetres / 10, { maximumFractionDigits: 1 });

  return (
    <div className="flex flex-col gap-4">
      <p className="text-center font-bold text-pretty">{t("adjustText")}</p>
      <AdjustEnds
        photo={photo}
        url={url}
        reference={reference}
        ends={ends}
        onChange={onChange}
      />
      <p className="text-center text-sm font-bold text-pretty text-soft">
        {t(`${reference.kind}Found`)}
      </p>

      <div aria-live="polite" className="min-h-24 text-center">
        {isSearching ? (
          <p className="flex items-center justify-center gap-3 pt-6 font-display text-2xl font-semibold">
            <LoaderCircle aria-hidden className="size-6 animate-spin" />
            {t("searchingFish")}
          </p>
        ) : estimate ? (
          <>
            <p className="font-bold text-soft">{t("estimated")}</p>
            <p className="font-display text-5xl font-semibold tabular-nums">
              {t("centimetres", { value: centimetres(estimate.length) })}
            </p>
            <p className="mt-1 font-bold text-soft tabular-nums">
              {t("margin", { value: centimetres(estimate.margin) })}
            </p>
          </>
        ) : (
          // It is already inside something that is read aloud.
          <Alert role={undefined} className="mx-auto max-w-md">
            {t(`${reference.kind}TooFar`)}
          </Alert>
        )}
      </div>

      <div className="flex w-full flex-col justify-center gap-4 sm:flex-row">
        {estimate && !isSearching && (
          <Button size="lg" onClick={() => onMeasure(estimate.length)}>
            {t("use")}
          </Button>
        )}
        {children}
      </div>
    </div>
  );
}
