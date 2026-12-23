"use client";

import { useTranslations } from "next-intl";

import { deleteAccountAction } from "@/actions/account";
import { ActionForm, Field, SubmitButton } from "@/components/action-form";
import { Mascot } from "@/components/mascot";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";

export function DeleteAccount() {
  const t = useTranslations("settings");

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="danger">{t("deleteTitle")}</Button>
      </DialogTrigger>
      <DialogContent
        title={t("deleteTitle")}
        description={t("deleteText")}
        image={<Mascot gesture="lost" className="-mt-8" />}
        focusField
      >
        <ActionForm action={deleteAccountAction}>
          <Field
            name="password"
            type="password"
            label={t("deleteConfirm")}
            autoComplete="current-password"
          />
          <SubmitButton variant="danger">{t("deleteAction")}</SubmitButton>
        </ActionForm>
      </DialogContent>
    </Dialog>
  );
}
