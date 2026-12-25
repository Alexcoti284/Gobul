import { cn } from "@/lib/utils";

// Wavy edge between two flat colours. Takes the current text colour, and goes a
// pixel under what follows: with the page at 125 %, the joint could be seen.
export function Wave({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1200 40"
      preserveAspectRatio="none"
      aria-hidden
      className={cn("-mb-px block h-5 w-full", className)}
    >
      <path
        fill="currentColor"
        d="M0 20C75 0 150 0 225 14S375 34 450 24S600 4 675 12S825 36 900 26S1080 2 1200 20V41H0Z"
      />
    </svg>
  );
}
