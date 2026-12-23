"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { updateProfileAction } from "@/actions/account";
import { ActionForm, Field, SubmitButton } from "@/components/action-form";
import { mascotSays } from "@/components/mascot-toast";
import { PhotoButton } from "@/components/photo-button";
import { UserAvatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import type { CurrentUser } from "@/lib/auth";

export function ProfileForm({ user }: { user: CurrentUser }) {
  const t = useTranslations("settings");
  // undefined: unchanged; null: removed
  const [photo, setPhoto] = useState<{ file: File; url: string } | null>();

  return (
    <ActionForm
      action={(data) => {
        if (photo !== undefined) data.set("avatar", photo?.file ?? "remove");
        return updateProfileAction(data);
      }}
      onSuccess={() => {
        setPhoto(undefined);
        mascotSays(t("saved"), "hello");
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
          <PhotoButton
            size="sm"
            maxSide={800}
            onPhoto={(file) =>
              setPhoto({ file, url: URL.createObjectURL(file) })
            }
          >
            {t("changePhoto")}
          </PhotoButton>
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
