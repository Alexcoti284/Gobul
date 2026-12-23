"use client";

import { Camera } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { toast } from "sonner";

import { buttonVariants } from "@/components/ui/button";
import { shrinkPhoto } from "@/lib/shrink-photo";
import { cn } from "@/lib/utils";

type PhotoButtonProps = {
  onPhoto: (photo: File) => void;
  maxSide?: number;
  size?: "sm" | "default" | "lg";
  variant?: "primary" | "secondary";
  children: ReactNode;
};

// Opens the camera or the gallery and hands over the photo, already small.
export function PhotoButton({
  onPhoto,
  maxSide,
  size,
  variant = "secondary",
  children,
}: PhotoButtonProps) {
  const t = useTranslations("errors");

  return (
    <label
      className={cn(
        buttonVariants({ variant, size }),
        "has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-sea-bright",
      )}
    >
      <Camera aria-hidden />
      {children}
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={async (event) => {
          const input = event.currentTarget;
          const file = input.files?.[0];
          if (!file) return;
          try {
            onPhoto(await shrinkPhoto(file, maxSide));
          } catch {
            toast.error(t("photoType"));
          }
          input.value = ""; // so the same file can be chosen again
        }}
      />
    </label>
  );
}
