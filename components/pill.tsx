import type { ComponentProps, ReactNode } from "react";

type PillProps = ComponentProps<"input"> & {
  type: "radio" | "checkbox";
  children: ReactNode;
};

// A small radio button or checkbox for long lists of options.
export function Pill({ children, ...input }: PillProps) {
  return (
    <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-2 border-sand-3 bg-card px-4 text-sm font-extrabold select-none hover:bg-sand-1 has-checked:border-turquoise-edge has-checked:bg-turquoise-1 has-checked:text-turquoise-dark has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-sea-bright">
      <input className="sr-only" {...input} />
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
