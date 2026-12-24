"use client";

import { Check, UserPlus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";

import { setFollowAction } from "@/actions/social";
import { does } from "@/components/notice";
import { Button } from "@/components/ui/button";

type FollowButtonProps = { username: string; isFollowed: boolean };

export function FollowButton({ username, isFollowed }: FollowButtonProps) {
  const t = useTranslations();
  const [followed, setFollowed] = useOptimistic(isFollowed);
  const [, startTransition] = useTransition();
  const Icon = followed ? Check : UserPlus;

  return (
    <Button
      size="sm"
      variant={followed ? "secondary" : "primary"}
      className="max-[22rem]:[&>svg]:hidden"
      onClick={() =>
        startTransition(async () => {
          setFollowed(!followed);
          if (!followed) does("gavina:hello");
          const result = await setFollowAction(username, !followed);
          if (!result.ok) toast.error(t(`errors.${result.error}`));
        })
      }
    >
      <Icon aria-hidden strokeWidth={2.5} />
      {t(followed ? "social.following" : "social.follow")}
    </Button>
  );
}
