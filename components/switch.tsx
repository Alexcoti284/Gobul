import type { ComponentProps } from "react";

type SwitchProps = Omit<ComponentProps<"input">, "type" | "role"> & {
  name: string;
  label: string;
  hint?: string;
};

export function Switch({ label, hint, ...input }: SwitchProps) {
  return (
    <label className="flex card cursor-pointer items-center justify-between gap-4 p-4">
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
        className="h-8 w-14 shrink-0 rounded-full border-[2.5px] border-pen bg-mist p-0.5 transition-colors peer-checked:bg-teal peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-sea-bright after:block after:h-full after:w-5.75 after:rounded-full after:border-[2.5px] after:border-pen after:bg-card after:transition-transform peer-checked:after:translate-x-6"
      />
    </label>
  );
}
