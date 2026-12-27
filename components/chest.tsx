import { cn } from "@/lib/utils";

type ChestProps = {
  isOpen?: boolean;
  isStill?: boolean; // closed, and without asking to be opened
  className?: string;
};

const drawing = {
  viewBox: "0 0 200 200",
  className: "absolute inset-0 size-full overflow-visible stroke-deep",
  fill: "none",
  strokeWidth: 7,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

// A chest that hops until someone opens it. Its lid is a drawing apart from the
// rest, because a browser moves a whole one without painting it again.
export function Chest({ isOpen, isStill, className }: ChestProps) {
  const isRestless = !isOpen && !isStill;
  return (
    <span
      aria-hidden
      className={cn(
        "relative block size-32 shrink-0 origin-[50%_88%]",
        isRestless && "animate-chest",
        className,
      )}
    >
      <svg {...drawing}>
        <path className="fill-deep" d="M34 104V84H166V104Z" />
        <path className="fill-sun stroke-none" d="M48 104Q100 74 152 104Z" />
      </svg>
      <svg
        {...drawing}
        className={cn(
          drawing.className,
          "origin-[14%_50%] transition-transform duration-550 ease-[cubic-bezier(0.34,1.5,0.64,1)]",
          isRestless && "animate-lid",
          isOpen && "translate-y-[-16%] rotate-[-14deg]",
        )}
      >
        <path
          className="fill-coral"
          d="M28 100V84C28 58 48 44 74 44H126C152 44 172 58 172 84V100Z"
        />
        <path className="fill-sun" d="M54 100V48M146 100V48" />
        <path
          className="fill-sun stroke-none"
          d="M45 97V56L60 49V97ZM140 97V49L155 56V97Z"
        />
        <path d="M44 100V54M62 100V46M138 100V46M156 100V54" />
        <path d="M28 100V84C28 58 48 44 74 44H126C152 44 172 58 172 84V100Z" />
      </svg>
      <svg {...drawing}>
        <path
          className="fill-coral"
          d="M28 100H172V166Q172 176 162 176H38Q28 176 28 166Z"
        />
        <path
          className="fill-sun stroke-none"
          d="M44 103H62V173H44ZM138 103H156V173H138Z"
        />
        <path d="M44 100V176M62 100V176M138 100V176M156 100V176" />
        <path d="M28 100H172V166Q172 176 162 176H38Q28 176 28 166Z" />
        <path
          className="fill-sun"
          d="M86 92H114V122Q114 128 108 128H92Q86 128 86 122Z"
        />
        <path d="M100 107V114" />
      </svg>
    </span>
  );
}
