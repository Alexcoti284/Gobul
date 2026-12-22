import Link from "next/link";
import { getFormatter, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { MapArt } from "@/components/map/map-art";
import { Mascot } from "@/components/mascot";
import { MeasureArt } from "@/components/measure/measure-art";
import { SpeciesArt } from "@/components/species-art";
import { Button } from "@/components/ui/button";
import { Wave } from "@/components/wave";
import { speciesIds, type SpeciesId } from "@/data/catalog";
import { getCurrentUser } from "@/lib/auth";
import { cn } from "@/lib/utils";

// A bestiary halfway: the species and whether each has been caught.
const examples: [SpeciesId, boolean][] = [
  ["dicentrarchus-labrax", true],
  ["esox-lucius", false],
  ["octopus-vulgaris", true],
  ["silurus-glanis", false],
  ["sparus-aurata", true],
  ["salmo-trutta", true],
  ["lepomis-gibbosus", true],
  ["scorpaena-scrofa", true],
  ["balistes-capriscus", false],
];

export default async function LandingPage() {
  const t = await getTranslations();
  const format = await getFormatter();
  const user = await getCurrentUser();

  return (
    <>
      <section className="flex min-h-[calc(100svh-10rem)] flex-col">
        <div className="mx-auto grid w-full max-w-5xl flex-1 items-end gap-6 px-4 pt-6 lg:grid-cols-[1.1fr_1fr]">
          <div className="text-center lg:self-center lg:pb-16 lg:text-left">
            <h1 className="text-[min(2.25rem,8.6vw)] leading-tight sm:text-5xl">
              {t.rich("landing.title", {
                line: (text) => <span className="block">{text}</span>,
              })}
            </h1>
            <p className="mx-auto mt-4 max-w-md text-lg text-pretty text-soft lg:mx-0">
              {t("landing.text")}
            </p>
            <div className="mx-auto mt-8 flex max-w-xs flex-col gap-4 lg:mx-0">
              {user ? (
                <Button size="lg" asChild>
                  <Link href="/feed">{t("landing.enter")}</Link>
                </Button>
              ) : (
                <>
                  <Button size="lg" asChild>
                    <Link href="/register">{t("landing.signUp")}</Link>
                  </Button>
                  <Button size="lg" variant="secondary" asChild>
                    <Link href="/login">{t("landing.logIn")}</Link>
                  </Button>
                </>
              )}
            </div>
          </div>
          <Mascot className="mx-auto -mb-14 size-64 lg:size-96" />
        </div>
        <Wave className="relative h-8 text-turquoise" />
      </section>

      <Band
        className="relative bg-turquoise pt-16"
        title={t("landing.bestiaryTitle", { count: speciesIds.length })}
        text={t("landing.bestiaryText")}
        art={
          <ul
            aria-hidden
            className="mx-auto grid w-full max-w-md grid-cols-3 gap-4 sm:gap-5"
          >
            {examples.map(([id, isCaught], i) => (
              <li key={id} className="relative">
                <span className="flex aspect-6/5 items-center pebble bg-turquoise-2 p-2 sm:p-3">
                  <SpeciesArt
                    id={id}
                    silhouette
                    className="bg-turquoise-edge/50"
                  />
                </span>
                {isCaught && (
                  <span
                    className="absolute inset-0 flex fill-in-view items-center pebble bg-white p-2 sm:p-3"
                    style={{
                      animationRange: `cover ${20 + 3 * i}% cover ${36 + 3 * i}%`,
                    }}
                  >
                    <SpeciesArt id={id} />
                  </span>
                )}
              </li>
            ))}
          </ul>
        }
      />

      <Wave className="h-8 bg-turquoise text-sea" />
      <Band
        className="bg-sea text-white"
        flip
        title={t("landing.measureTitle")}
        text={t("landing.measureText")}
        art={
          <div aria-hidden className="relative">
            <MeasureArt />
            <p className="absolute right-[7%] bottom-[14%] rounded-full bg-white px-4 py-1 font-display text-xl font-semibold text-ink">
              {t("measure.centimetres", { value: format.number(42.5) })}
            </p>
          </div>
        }
      />

      <Wave className="h-8 bg-sea text-sand-2" />
      <Band
        className="bg-sand-2"
        title={t("landing.privacyTitle")}
        text={t("landing.privacyText")}
        art={<MapArt />}
      >
        {!user && (
          <Button size="lg" className="mt-8" asChild>
            <Link href="/register">{t("landing.signUp")}</Link>
          </Button>
        )}
      </Band>
      <Wave className="h-8 bg-sand-2 text-sand-1" />
    </>
  );
}

function Band({
  title,
  text,
  art,
  flip,
  className,
  children,
}: {
  title: string;
  text: string;
  art: ReactNode;
  flip?: boolean; // the picture first, on large screens
  className: string;
  children?: ReactNode;
}) {
  return (
    <section className={cn("py-10 sm:py-14", className)}>
      <div className="mx-auto grid max-w-5xl items-center gap-10 px-4 lg:grid-cols-2 lg:gap-16">
        <div
          className={cn("text-center lg:text-left", flip && "lg:order-last")}
        >
          <h2 className="text-3xl sm:text-4xl">{title}</h2>
          <p className="mx-auto mt-4 max-w-md text-lg font-semibold text-pretty lg:mx-0">
            {text}
          </p>
          {children}
        </div>
        {art}
      </div>
    </section>
  );
}
