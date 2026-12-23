import type { ComponentProps } from "react";

type SwitchProps = Omit<ComponentProps<"input">, "type" | "role"> & {
  name: string;
  label: string;
  hint?: string;
};

export function Switch({ label, hint, ...input }: SwitchProps) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-3xl border-2 border-sand-2 bg-card p-4">
      <span>
        <span className="block font-extrabold">{label}</span>
        {hint && (
          <span className="mt-0.5 block text-sm text-pretty text-soft">
            {hint}
          </span>
        )}
      </span>
      {/* An unchecked box sends nothing, so this says "off" for it. */}
      <input type="hidden" name={input.name} value="" />
      <input
        type="checkbox"
        role="switch"
        className="peer sr-only"
        {...input}
      />
      <span
        aria-hidden
        className="h-8 w-14 shrink-0 rounded-full bg-field p-1 transition-colors peer-checked:bg-turquoise-edge peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-sea-bright after:block after:size-6 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-6"
      />
    </label>
  );
}
