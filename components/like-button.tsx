"use client";

import { Heart } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";

import { setLikeAction } from "@/actions/social";
import { Icon } from "@/components/icon";
import { does } from "@/components/notice";
import type { Target } from "@/db/queries/social";
import { cn } from "@/lib/utils";

type LikeButtonProps = { target: Target; liked: boolean; likes: number };

export function LikeButton({ target, ...initial }: LikeButtonProps) {
  const t = useTranslations();
  const format = useFormatter();
  const [{ liked, likes }, setState] = useState(initial);

  // Shows the change at once and takes it back if it could not be saved.
  async function toggle() {
    const next = !liked;
    setState({ liked: next, likes: likes + (next ? 1 : -1) });
    if (next) does("gavina:love");
    const result = await setLikeAction(target, next);
    if (!result.ok) {
      setState({ liked, likes });
      toast.error(t(`errors.${result.error}`));
    }
  }

  return (
    <button
      type="button"
      aria-pressed={liked}
      onClick={toggle}
      className={cn(
        "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-2xl px-3 font-bold hover:bg-coral-1",
        liked ? "text-coral-dark" : "text-soft",
      )}
    >
      {liked ? (
        <Icon name="heart" className="-mx-0.5 size-7 animate-pop" />
      ) : (
        <Heart aria-hidden className="size-6" strokeWidth={2.2} />
      )}
      <span className="sr-only">{t("social.like")}</span>
      <span aria-hidden>{format.number(likes)}</span>
      <span className="sr-only">{t("social.likes", { count: likes })}</span>
    </button>
  );
}
