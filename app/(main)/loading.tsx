import { useTranslations } from "next-intl";

// A float bobbing on the water while the page arrives.
export default function Loading() {
  const t = useTranslations("common");
  return (
    <div
      role="status"
      className="flex min-h-[60dvh] flex-col items-center justify-center"
    >
      <svg viewBox="0 0 80 80" aria-hidden className="size-20">
        <g className="origin-center animate-bob">
          <path
            d="M40 4V22"
            className="stroke-ink"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle cx="40" cy="38" r="17" className="fill-white" />
          <path d="M23 38a17 17 0 0 1 34 0Z" className="fill-coral" />
          <circle
            cx="40"
            cy="38"
            r="17"
            className="stroke-ink"
            fill="none"
            strokeWidth="4"
          />
        </g>
        <path
          d="M0 52C10 45 18 45 27 51S46 57 54 51S71 45 80 52V80H0Z"
          className="fill-turquoise"
        />
      </svg>
      <span className="sr-only">{t("loading")}</span>
    </div>
  );
}
