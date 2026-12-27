import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { Marker } from "@/components/measure/marker";

import { PrintButton } from "./print-button";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("measure.marker");
  return { title: t("title"), description: t("text") };
}

// The marker to print. Its drawing is in millimetres, so it comes out at its
// real size: the black square measures 10 cm and the paper to cut, 12.4.
export default async function MarkerPage() {
  const t = await getTranslations("measure.marker");

  return (
    <div className="mx-auto grid w-full max-w-page grid-cols-1 gap-10 px-4 py-8 lg:grid-cols-2 lg:items-center lg:px-10 print:block print:p-0">
      <div className="print:hidden">
        <h1 className="text-4xl">{t("title")}</h1>
        <p className="mt-3 text-lg text-pretty text-soft">{t("text")}</p>
        <ol className="mt-6 list-decimal space-y-3 pl-6 font-bold text-pretty marker:font-extrabold marker:text-teal-dark">
          <li>{t("stepPrint")}</li>
          <li>{t("stepCheck")}</li>
          <li>{t("stepCut")}</li>
        </ol>
        <div className="mt-8">
          <PrintButton>{t("print")}</PrintButton>
        </div>
      </div>

      <div className="rounded-sheet border-2 border-pen bg-white p-4 print:border-0 print:p-0">
        <svg
          viewBox="-14 -14 128 140"
          role="img"
          aria-label={t("alt")}
          className="mx-auto block h-auto w-full max-w-[128mm] text-[#000] print:w-[128mm]"
        >
          <rect
            x="-12"
            y="-12"
            width="124"
            height="124"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.4"
            strokeDasharray="0.4 2"
            strokeLinecap="round"
          />
          <Marker />
          <path
            d="M0 117V121M100 117V121M0 119H100"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.4"
          />
          <text
            x="50"
            y="124.5"
            textAnchor="middle"
            fontSize="4"
            fontWeight="700"
            fill="currentColor"
          >
            {t("sheet")}
          </text>
        </svg>
      </div>
    </div>
  );
}
