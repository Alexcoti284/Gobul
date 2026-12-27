"use client";

import { useEffect, useEffectEvent, useRef, type ComponentProps } from "react";

type RadioProps = Omit<ComponentProps<"input">, "type" | "onChange"> & {
  onChange?: () => void;
};

/** A radio button. When the page keeps which one is chosen, what was pressed
 *  while it was still loading counts too: the browser has already marked it, so
 *  pressing it again would say nothing. */
export function Radio({ checked, onChange, ...props }: RadioProps) {
  const input = useRef<HTMLInputElement>(null);
  const hear = useEffectEvent(() => {
    if (checked === false && input.current!.checked) onChange?.();
  });
  useEffect(() => hear(), []);

  return (
    <input
      ref={input}
      type="radio"
      className="sr-only"
      checked={checked}
      onChange={onChange}
      {...props}
    />
  );
}
