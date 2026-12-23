"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import { addCommentAction } from "@/actions/social";
import { ActionForm, Field, SubmitButton } from "@/components/action-form";
import { mascotDoes } from "@/components/mascot-toast";
import type { Target } from "@/db/queries/social";

export function CommentForm({ target }: { target: Target }) {
  const t = useTranslations("social");
  // A new form each time one is sent, which leaves the field empty.
  const [sent, setSent] = useState(0);

  return (
    <ActionForm
      key={sent}
      action={(data) => addCommentAction(target, data)}
      onSuccess={() => {
        setSent(sent + 1);
        mascotDoes("write");
      }}
      className="gap-3"
    >
      <Field
        name="body"
        label={t("write")}
        render={(props) => (
          <textarea
            {...props}
            rows={2}
            maxLength={500}
            className={`${props.className} py-3`}
          />
        )}
      />
      <SubmitButton size="default" className="self-start">
        {t("send")}
      </SubmitButton>
    </ActionForm>
  );
}
