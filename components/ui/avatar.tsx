"use client";

import * as AvatarPrimitive from "@radix-ui/react-avatar";

import { cn } from "@/lib/utils";

type UserAvatarProps = {
  user: { name: string; avatar: string | null };
  className?: string;
};

// Decorative: the name is always written next to it.
export function UserAvatar({ user, className }: UserAvatarProps) {
  return (
    <AvatarPrimitive.Root
      aria-hidden
      className={cn(
        "relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-deep bg-sea-1 font-display text-lg font-semibold text-sea-dark",
        className,
      )}
    >
      {user.avatar && (
        <AvatarPrimitive.Image
          src={`/api/photos/${user.avatar}?size=small`}
          alt=""
          className="size-full object-cover"
        />
      )}
      <AvatarPrimitive.Fallback>
        {user.name.charAt(0).toUpperCase()}
      </AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  );
}
