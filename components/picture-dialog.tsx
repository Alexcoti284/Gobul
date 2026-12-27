"use client";

import { Pencil } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, useTransition, type ReactNode } from "react";
import { toast } from "sonner";

import { changePictureAction } from "@/actions/account";
import { wearAction } from "@/actions/rewards";
import { isSpeciesId, speciesIds } from "@/data/catalog";
import { itemsOf, prizes, type Belonging } from "@/data/rewards";
import { cn } from "@/lib/utils";

import { ChestIcon } from "./icons";
import { says } from "./notice";
import { PhotoButton } from "./photo-button";
import { UserAvatar, type Face } from "./ui/avatar";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogTrigger } from "./ui/dialog";
import { Radio } from "./ui/radio";

type PictureDialogProps = { user: Face; belongings: Belonging[] };

/** Your own picture. Pressing it offers the others. */
export function PictureDialog({ user, belongings }: PictureDialogProps) {
  const t = useTranslations("picture");
  const [isOpen, setOpen] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      <DialogTrigger
        aria-label={t("change")}
        className="group relative block size-full cursor-pointer rounded-full"
      >
        <UserAvatar user={user} className="size-full text-[1em]" />
        <span className="absolute -right-1 -bottom-1 flex size-9 items-center justify-center rounded-full border-2 border-deep bg-teal text-deep group-hover:bg-sun">
          <Pencil aria-hidden className="size-4" strokeWidth={3} />
        </span>
      </DialogTrigger>
      <DialogContent fullScreen title={t("title")}>
        <Pictures
          user={user}
          belongings={belongings}
          onSaved={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function Pictures({
  user,
  belongings,
  onSaved,
}: PictureDialogProps & { onSaved: () => void }) {
  const t = useTranslations();
  const [avatar, setAvatar] = useState(user.avatar);
  const [photo, setPhoto] = useState<File>(); // the one that is being shown
  const [isSaving, startSaving] = useTransition();

  function choose(avatar: string | null, photo?: File) {
    setAvatar(avatar);
    setPhoto(photo);
  }

  const save = () =>
    startSaving(async () => {
      const data = new FormData();
      if (photo) data.set("photo", photo);
      const result =
        photo || !avatar
          ? await changePictureAction(data)
          : await wearAction(avatar as Belonging);
      if (!result.ok) {
        toast.error(t(`errors.${result.error}`));
        return;
      }
      onSaved();
      says(t("picture.saved"), "cranc:catch");
    });

  const all = itemsOf("avatar");
  const options = (pictures: readonly Belonging[]) => (
    <div className="grid grid-cols-4 gap-3 sm:grid-cols-7">
      {pictures.map((id) => (
        <Option
          key={id}
          id={id}
          isOwned={belongings.includes(id)}
          isChosen={avatar === id}
          onChoose={() => choose(id)}
        />
      ))}
    </div>
  );

  return (
    <>
      <div className="flex items-center gap-7 p-2">
        <UserAvatar user={{ ...user, avatar }} className="size-24 text-4xl" />
        <div className="flex flex-col items-start gap-3 sm:flex-row">
          <PhotoButton
            size="sm"
            maxSide={800}
            onPhoto={(file) => choose(URL.createObjectURL(file), file)}
          >
            {t("picture.upload")}
          </PhotoButton>
          {avatar && (
            <Button variant="ghost" size="sm" onClick={() => choose(null)}>
              {t("picture.remove")}
            </Button>
          )}
        </div>
      </div>

      <Group name={t("picture.cast")}>
        {options(all.filter((id) => !prizes.includes(id)))}
      </Group>
      <Group name={t("picture.chests")}>
        {options(all.filter((id) => prizes.includes(id)))}
      </Group>
      <Group name={t("picture.fish")}>
        {options(speciesIds.filter((id) => belongings.includes(id)))}
        <p className="mt-3 text-sm text-soft">{t("picture.fishText")}</p>
      </Group>

      <div className="ruled-t sticky -bottom-6 -mx-6 mt-6 -mb-6 bg-card px-6 py-4 before:bg-line">
        <Button
          size="lg"
          className="w-full sm:w-auto"
          disabled={isSaving || avatar === user.avatar}
          onClick={save}
        >
          {t(isSaving ? "common.saving" : "picture.save")}
        </Button>
      </div>
    </>
  );
}

function Group({ name, children }: { name: string; children: ReactNode }) {
  return (
    <fieldset className="mt-7">
      <legend className="mb-3 font-display text-lg font-semibold">
        {name}
      </legend>
      {children}
    </fieldset>
  );
}

type OptionProps = {
  id: Belonging;
  isOwned: boolean;
  isChosen: boolean;
  onChoose: () => void;
};

function Option({ id, isOwned, isChosen, onChoose }: OptionProps) {
  const t = useTranslations();
  const name = !isOwned
    ? t("rewards.hidden")
    : isSpeciesId(id)
      ? t(`species.${id}`)
      : t(`items.${id}`);
  return (
    <label
      title={name}
      className={cn(
        "relative rounded-full",
        isOwned
          ? "cursor-pointer has-checked:outline-4 has-checked:outline-offset-2 has-checked:outline-teal has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-sea-bright"
          : "pointer-events-none",
      )}
    >
      <Radio
        name="picture"
        checked={isChosen}
        disabled={!isOwned}
        onChange={onChoose}
      />
      <UserAvatar
        user={{ name: "", avatar: id, frame: "plain" }}
        className={cn(
          "aspect-square h-auto w-full",
          !isOwned && "opacity-15 brightness-0 dark:opacity-20 dark:invert",
        )}
      />
      {!isOwned && <ChestIcon className="absolute inset-0 m-auto size-8" />}
      <span className="sr-only">{name}</span>
    </label>
  );
}
