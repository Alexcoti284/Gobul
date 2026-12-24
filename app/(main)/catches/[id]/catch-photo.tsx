"use client";

import { useTranslations } from "next-intl";
import { useTransition } from "react";
import { toast } from "sonner";

import { updateCatchAction } from "@/actions/catches";
import { says } from "@/components/notice";
import { PhotoButton } from "@/components/photo-button";
import { SpeciesScene } from "@/components/species-scene";
import { Button } from "@/components/ui/button";
import type { SpeciesId } from "@/data/catalog";

type CatchPhotoProps = {
  catchId: string;
  photo: string | null;
  speciesId: SpeciesId;
  isMine: boolean;
};

export function CatchPhoto({
  catchId,
  photo,
  speciesId,
  isMine,
}: CatchPhotoProps) {
  const t = useTranslations();
  const [pending, startTransition] = useTransition();

  const save = (value: File | "remove") =>
    startTransition(async () => {
      const data = new FormData();
      data.set("photo", value);
      const result = await updateCatchAction(catchId, data);
      if (result.ok) says(t("catch.saved"), "gobul:love");
      else toast.error(t(`errors.${result.error}`));
    });

  return (
    <div aria-busy={pending} className={pending ? "opacity-60" : undefined}>
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element -- needs the cookie
        <img
          src={`/api/photos/${photo}`}
          alt={t("catch.photoAlt", { species: t(`species.${speciesId}`) })}
          className="aspect-[auto_4/3] max-h-[70vh] w-full rounded-3xl bg-line object-contain"
        />
      ) : (
        <SpeciesScene
          id={speciesId}
          isCaught
          className="h-60 rounded-3xl [--scale:6] lg:h-90"
        />
      )}
      {isMine && (
        <div className="mt-3 flex flex-wrap gap-3">
          <PhotoButton size="sm" onPhoto={save}>
            {pending
              ? t("common.saving")
              : t(photo ? "catch.changePhoto" : "catch.addPhoto")}
          </PhotoButton>
          {photo && (
            <Button
              size="sm"
              variant="ghost"
              disabled={pending}
              onClick={() => save("remove")}
            >
              {t("catch.removePhoto")}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
