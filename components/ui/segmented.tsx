import type { ReactNode } from "react";

type SegmentedProps<T extends string> = {
  label: string;
  options: { value: T; name: ReactNode }[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
};

// A few options in a row, with one of them always chosen.
export function Segmented<T extends string>({
  label,
  options,
  value: current,
  onChange,
  disabled,
}: SegmentedProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex min-h-12 w-fit inked bg-card p-1"
    >
      {options.map(({ value, name }) => (
        <button
          key={value}
          type="button"
          aria-pressed={value === current}
          disabled={disabled}
          onClick={() => onChange(value)}
          className="cursor-pointer rounded-xl px-3 text-sm font-extrabold text-soft hover:bg-mist aria-pressed:bg-teal aria-pressed:text-deep sm:px-4"
        >
          {name}
        </button>
      ))}
    </div>
  );
}
