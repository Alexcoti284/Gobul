"use client";

import { useRef, type ReactNode } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

type DialogContentProps = {
  title: string;
  description?: ReactNode;
  image?: ReactNode;
  // For dialogs that only ask for one thing. The rest focus the dialog itself,
  // so that the keyboard of a phone does not cover it right away.
  focusField?: boolean;
  fullScreen?: boolean; // on phones; on larger screens, as tall as they are
  sheet?: boolean; // comes up from the bottom
  wide?: boolean; // with room for two columns on computers
  children: ReactNode;
};

/** As a ref. While a list or a calendar is open in the dialog, Escape, the wheel
 *  and what is pressed outside are for it: the dialog does not get to know. */
function letWhatIsOnTop(element: HTMLElement | null) {
  const closed = new AbortController();
  for (const type of ["keydown", "wheel", "pointerdown"]) {
    window.addEventListener(
      type,
      (event) => {
        if (event instanceof KeyboardEvent && event.key !== "Escape") return;
        if (element?.querySelector(":is(:popover-open, select:open)")) {
          event.stopPropagation();
        }
      },
      { capture: true, passive: true, signal: closed.signal },
    );
  }
  return () => closed.abort();
}

export function DialogContent({
  title,
  description,
  image,
  focusField,
  fullScreen,
  sheet,
  wide,
  children,
}: DialogContentProps) {
  const t = useTranslations("common");
  const content = useRef<HTMLDivElement>(null);

  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-shade/65 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
      <DialogPrimitive.Content
        // Radix warns when the dialog has no description.
        {...(description ? {} : { "aria-describedby": undefined })}
        ref={content}
        onOpenAutoFocus={(event) => {
          if (focusField) return;
          event.preventDefault();
          content.current?.focus();
        }}
        className={cn(
          "fixed z-50 mx-auto overflow-y-auto border-[2.5px] border-pen bg-card p-6 duration-200 outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0",
          sheet
            ? "inset-x-0 bottom-0 max-h-[88dvh] max-w-lg rounded-t-3xl border-b-0 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] data-[state=closed]:slide-out-to-bottom-24 data-[state=open]:slide-in-from-bottom-24"
            : "data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
          fullScreen &&
            "inset-0 max-w-3xl max-sm:border-0 sm:inset-y-6 sm:rounded-sheet",
          !sheet &&
            !fullScreen &&
            "inset-x-4 top-1/2 max-h-[calc(100dvh-2rem)] max-w-md -translate-y-1/2 rounded-sheet",
          wide && "lg:max-w-4xl lg:p-8",
        )}
      >
        {image && <div className="mb-4 flex justify-center">{image}</div>}
        <DialogPrimitive.Title
          className={`font-display text-2xl font-semibold text-balance ${image ? "text-center" : "ruled-b relative pr-10 pb-3"}`}
        >
          {title}
        </DialogPrimitive.Title>
        {description && (
          <DialogPrimitive.Description
            className={`text-pretty text-soft ${image ? "mt-2 text-center" : "mt-4"}`}
          >
            {description}
          </DialogPrimitive.Description>
        )}
        <div ref={letWhatIsOnTop} className="mt-5">
          {children}
        </div>
        <DialogPrimitive.Close
          aria-label={t("close")}
          className="absolute top-4 right-4 flex size-11 cursor-pointer items-center justify-center rounded-full text-soft hover:bg-mist"
        >
          <X className="size-5" strokeWidth={3} />
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}
