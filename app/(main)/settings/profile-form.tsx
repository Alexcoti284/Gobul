"use client";

import { useTranslations } from "next-intl";

import { updateProfileAction } from "@/actions/account";
import { ActionForm, Field, SubmitButton } from "@/components/action-form";
import { says } from "@/components/notice";
import { PictureDialog } from "@/components/picture-dialog";
import type { Belonging } from "@/data/rewards";
import type { CurrentUser } from "@/lib/auth";

type ProfileFormProps = { user: CurrentUser; belongings: Belonging[] };

export function ProfileForm({ user, belongings }: ProfileFormProps) {
  const t = useTranslations("settings");

  return (
    <ActionForm
      action={updateProfileAction}
      onSuccess={() => says(t("saved"), "cranc:catch")}
    >
      <div className="mt-3 ml-3 size-24 text-4xl">
        <PictureDialog user={user} belongings={belongings} />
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
