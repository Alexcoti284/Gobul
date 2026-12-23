"use client";

import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";

import { setLikeAction } from "@/actions/social";
import { mascotDoes } from "@/components/mascot-toast";
import { PixelIcon } from "@/components/pixel-icon";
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
    if (next) mascotDoes("love");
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
        "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-3 font-extrabold hover:bg-coral-1",
        liked ? "text-coral-dark" : "text-soft",
      )}
    >
      <PixelIcon
        key={String(liked)}
        name={liked ? "heart" : "heartEmpty"}
        className={cn(liked && "animate-pop")}
      />
      <span className="sr-only">{t("social.like")}</span>
      <span aria-hidden>{format.number(likes)}</span>
      <span className="sr-only">{t("social.likes", { count: likes })}</span>
    </button>
  );
}
