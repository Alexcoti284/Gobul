import { iconNames, type IconName } from "@/data/icons";
import { cn } from "@/lib/utils";

const COLUMNS = 8;
const ROWS = Math.ceil(iconNames.length / COLUMNS);

type IconProps = { name: IconName; className?: string };

// Always decorative: there is text next to it, or a label around it.
export function Icon({ name, className }: IconProps) {
  const i = iconNames.indexOf(name);
  return (
    <span
      aria-hidden
      className={cn(
        "block size-8 shrink-0 bg-[url(/art/icons.webp)] bg-no-repeat",
        className,
      )}
      style={{
        backgroundSize: `${COLUMNS * 100}% ${ROWS * 100}%`,
        backgroundPosition: `${((i % COLUMNS) / (COLUMNS - 1)) * 100}% ${(Math.floor(i / COLUMNS) / (ROWS - 1)) * 100}%`,
      }}
    />
  );
}
