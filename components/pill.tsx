import type { ComponentProps, ReactNode } from "react";

import { Radio } from "./ui/radio";

type PillProps = ComponentProps<typeof Radio> & {
  type: "radio" | "checkbox";
  children: ReactNode;
};

// A small radio button or checkbox for long lists of options.
export function Pill({ type, children, ...input }: PillProps) {
  return (
    <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 inked bg-card px-4 text-sm font-extrabold select-none hover:bg-mist has-checked:bg-teal has-checked:text-deep has-checked:[--pen:--theme(--color-deep)] has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-sea-bright">
      {type === "radio" ? (
        <Radio {...input} />
      ) : (
        <input type="checkbox" className="sr-only" {...input} />
      )}
      {children}
    </label>
  );
}

export function PillGroup({
  legend,
  children,
}: {
  legend: string;
  children: ReactNode;
}) {
  return (
    <fieldset>
      <legend className="mb-2 font-extrabold">{legend}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}
