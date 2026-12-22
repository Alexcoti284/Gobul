"use client";

import { Ruler } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";

import { Field } from "@/components/action-form";
import { MeasureDialog } from "@/components/measure/measure-dialog";
import { Button } from "@/components/ui/button";

type LengthFieldProps = { defaultValue: string; photo: string | null };

export function LengthField({ defaultValue, photo }: LengthFieldProps) {
  const t = useTranslations();
  const format = useFormatter();
  const [value, setValue] = useState(defaultValue);
  const [isMeasured, setMeasured] = useState(false);

  return (
    <>
      <Field
        name="length"
        label={t("catch.lengthCm")}
        hint={isMeasured ? t("measure.note") : undefined}
        inputMode="decimal"
        autoComplete="off"
        value={value}
        onChange={(event) => {
          setValue(event.target.value);
          setMeasured(false);
        }}
      />
      {isMeasured && <input type="hidden" name="lengthSource" value="photo" />}
      <MeasureDialog
        photo={photo ? `/api/photos/${photo}` : undefined}
        onMeasure={(millimetres) => {
          setValue(
            format.number(millimetres / 10, {
              useGrouping: false,
              maximumFractionDigits: 1,
            }),
          );
          setMeasured(true);
        }}
      >
        <Button variant="secondary">
          <Ruler aria-hidden />
          {t("measure.open")}
        </Button>
      </MeasureDialog>
    </>
  );
}
