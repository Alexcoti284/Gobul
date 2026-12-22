"use client";

import { useState } from "react";
import { Camera } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { updateProfileAction } from "@/actions/account";
import { ActionForm, Field, SubmitButton } from "@/components/action-form";
import { UserAvatar } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import type { CurrentUser } from "@/lib/auth";
import { shrinkPhoto } from "@/lib/shrink-photo";
import { cn } from "@/lib/utils";

export function ProfileForm({ user }: { user: CurrentUser }) {
  const t = useTranslations("settings");
  const errors = useTranslations("errors");
  // undefined: unchanged; null: removed
  const [photo, setPhoto] = useState<{ file: File; url: string } | null>();

  async function choose(file: File | undefined) {
    if (!file) return;
    try {
      const small = await shrinkPhoto(file, 800);
      setPhoto({ file: small, url: URL.createObjectURL(small) });
    } catch {
      toast.error(errors("photoType"));
    }
  }

  return (
    <ActionForm
      action={(data) => {
        if (photo !== undefined) data.set("avatar", photo?.file ?? "remove");
        return updateProfileAction(data);
      }}
      onSuccess={() => {
        setPhoto(undefined);
        toast.success(t("saved"));
      }}
    >
      <div className="flex items-center gap-4">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photo.url}
            alt=""
            className="size-20 rounded-full object-cover"
          />
        ) : (
          <UserAvatar
            user={photo === null ? { ...user, avatar: null } : user}
            className="size-20 text-3xl"
          />
        )}
        <div className="flex flex-wrap gap-3">
          <label
            className={cn(
              buttonVariants({ variant: "secondary", size: "sm" }),
              "has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-sea",
            )}
          >
            <Camera aria-hidden />
            {t("changePhoto")}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={(event) => choose(event.target.files?.[0])}
            />
          </label>
          {(photo || (user.avatar && photo === undefined)) && (
            <Button variant="ghost" size="sm" onClick={() => setPhoto(null)}>
              {t("removePhoto")}
            </Button>
          )}
        </div>
      </div>

      <Field
        name="name"
        label={t("name")}
        defaultValue={user.name}
        maxLength={40}
        autoComplete="nickname"
      />
      <Field
        name="bio"
        label={t("bio")}
        hint={t("bioHint")}
        render={(props) => (
          <textarea
            {...props}
            rows={3}
            maxLength={280}
            defaultValue={user.bio ?? ""}
            className={`${props.className} py-3`}
          />
        )}
      />
      <Field
        name="area"
        label={t("area")}
        hint={t("areaHint")}
        defaultValue={user.area ?? ""}
        maxLength={60}
      />
      <SubmitButton className="self-start">{t("save")}</SubmitButton>
    </ActionForm>
  );
}
