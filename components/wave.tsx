import { cn } from "@/lib/utils";

type WaveProps = {
  className?: string; // text colour for the water, background for what is above
  moving?: boolean;
};

// Edge of waves between two flat colours.
export function Wave({ className, moving }: WaveProps) {
  return (
    <div aria-hidden className={cn("h-8", className)}>
      <div
        className={cn("h-full bg-current waves", moving && "animate-drift")}
      />
    </div>
  );
}
