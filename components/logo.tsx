import { siteName } from "@/config/site";
import { cn } from "@/lib/utils";

// Same drawing as design/logo/simbolo.svg, in the current text colour.
export function LogoSymbol({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 256 256"
      aria-hidden
      className={cn("size-12 shrink-0", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="11"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M42 82C26 76 13 94 11 124C8 160 26 186 58 182C82 179 98 166 128 166C158 166 174 179 198 182C230 186 248 160 245 124C243 94 230 76 214 82" />
      <path d="M44 158C44 127 80 109 128 109C176 109 212 127 212 158M52 202C66 222 94 231 128 231C162 231 190 222 204 202" />
      <path d="M66 143H88M168 143H190" />
      <path d="M77 149h.01M179 149h.01" strokeWidth="15" />
      <path d="M114 148h.01M142 148h.01" strokeWidth="8" />
      <path
        d="M109 194C108 205 104 212 97 217M147 194C148 205 152 212 159 217"
        strokeWidth="9"
      />
      <path d="M82 86C86 97 106 101 128 101C150 101 170 97 174 86" />
      <path d="M101 96L98 40C98 27 111 26 119 31C125 35 131 35 137 31C145 26 158 27 158 40L155 96M100 76C117 82 139 82 156 76" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2", className)}>
      <LogoSymbol />
      <span className="font-display text-3xl font-semibold">{siteName}</span>
    </span>
  );
}
