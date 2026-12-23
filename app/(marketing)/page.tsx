import Link from "next/link";
import { getFormatter, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { MapArt } from "@/components/map/map-art";
import { MeasureArt } from "@/components/measure/measure-art";
import { PixelIcon } from "@/components/pixel-icon";
import { SpeciesArt } from "@/components/species-art";
import { Button } from "@/components/ui/button";
import { Wave } from "@/components/wave";
import { WelcomeMascot } from "@/components/welcome-mascot";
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

// left (%), top (%), scale and delay (s) of each cloud
const clouds = [
  [2, 40, 6, -30],
  [5, 3, 8, -95],
  [8, 52, 5, -72],
];
// left (%) and top (%)
const stars = [
  [6, 14],
  [15, 38],
  [22, 7],
  [31, 55],
  [68, 48],
  [74, 9],
  [83, 40],
  [94, 58],
];

export default async function LandingPage() {
  const t = await getTranslations();
  const format = await getFormatter();
  const user = await getCurrentUser();

  return (
    <>
      {/* Just the sky, the water and the mascot fit in the first screen. */}
      <section className="relative isolate flex h-[calc(100svh-5rem)] min-h-136 flex-col items-center overflow-hidden px-4 pt-[4svh] text-center">
        <Sky />
        <h1 className="text-[min(2.25rem,8.6vw)] leading-tight sm:text-6xl">
          {t.rich("landing.title", {
            line: (text) => <span className="block">{text}</span>,
          })}
        </h1>
        <div className="mt-7 flex w-full max-w-xs flex-col gap-4 sm:mt-9 sm:max-w-none sm:flex-row sm:justify-center">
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
        <div className="mt-auto -mb-9 tall:-mb-13">
          <WelcomeMascot />
        </div>
        <Wave
          moving
          className="absolute inset-x-0 bottom-[calc(14svh-0.75rem)] -z-10 text-water-far"
        />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-[calc(14svh-0.75rem)] bg-water-far" />
        <div className="relative -mx-4 self-stretch text-water">
          <Wave moving className="-mb-px" />
          <div className="h-[calc(14svh-2rem)] bg-water" />
        </div>
      </section>

      <p className="bg-water px-4 pt-14 text-center font-display text-2xl font-semibold text-balance sm:pt-20 sm:text-3xl">
        <span className="mx-auto block max-w-3xl">{t("landing.text")}</span>
      </p>
      <Band
        className="bg-water"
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
                    className="absolute inset-0 flex fill-in-view items-center pebble bg-card p-2 sm:p-3"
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

      <Wave className="bg-water text-depth" />
      <Band
        className="bg-depth text-white"
        flip
        title={t("landing.measureTitle")}
        text={t("landing.measureText")}
        art={
          <div aria-hidden className="relative">
            <MeasureArt />
            <p className="absolute right-[7%] bottom-[14%] rounded-full bg-card px-4 py-1 font-display text-xl font-semibold text-ink">
              {t("measure.centimetres", { value: format.number(42.5) })}
            </p>
          </div>
        }
      />

      <Wave className="bg-depth text-sand-2" />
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
      <Wave className="bg-sand-2 text-sand-1" />
    </>
  );
}

// Clouds that go by and, at night, the moon and a few stars. On phones, none of
// them behind the words.
function Sky() {
  return (
    <div aria-hidden className="absolute inset-0 -z-20">
      <PixelIcon
        name="moon"
        scale={5}
        className="absolute top-[45%] right-[6%] hidden sm:top-[9%] sm:right-[8%] dark:block"
      />
      <div className="hidden dark:block">
        {stars.map(([left, top]) => (
          <span
            key={left}
            className={cn(
              "absolute size-1 bg-sun",
              top < 40 && "max-sm:hidden",
            )}
            style={{ left: `${left}%`, top: `${top}%` }}
          />
        ))}
      </div>
      {clouds.map(([left, top, scale, delay]) => (
        <PixelIcon
          key={left}
          name="cloud"
          scale={scale}
          className={cn("absolute animate-pass", top < 40 && "max-sm:hidden")}
          style={{
            left: `${left}%`,
            top: `${top}%`,
            animationDelay: `${delay}s`,
          }}
        />
      ))}
    </div>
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
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 lg:grid-cols-2 lg:gap-20">
        <div
          className={cn("text-center lg:text-left", flip && "lg:order-last")}
        >
          <h2 className="text-3xl sm:text-4xl lg:text-5xl">{title}</h2>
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
