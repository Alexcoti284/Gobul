"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import { changePasswordAction } from "@/actions/account";
import { ActionForm, Field, SubmitButton } from "@/components/action-form";
import { says } from "@/components/notice";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";

export function ChangePassword() {
  const t = useTranslations();
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="secondary">{t("settings.changePassword")}</Button>
      </DialogTrigger>
      <DialogContent
        title={t("settings.changePassword")}
        description={t("settings.changePasswordText")}
        focusField
      >
        <ActionForm
          action={changePasswordAction}
          onSuccess={() => {
            setOpen(false);
            says(t("settings.passwordSaved"), "cranc:catch");
          }}
        >
          <Field
            name="current"
            type="password"
            label={t("settings.currentPassword")}
            autoComplete="current-password"
          />
          <Field
            name="password"
            type="password"
            label={t("settings.newPassword")}
            hint={t("auth.passwordHint")}
            autoComplete="new-password"
          />
          <SubmitButton>{t("settings.savePassword")}</SubmitButton>
        </ActionForm>
      </DialogContent>
    </Dialog>
  );
}
