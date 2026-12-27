import Link from "next/link";
import { getFormatter, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { Character } from "@/components/character";
import { Dive, Host, LastChest } from "@/components/landing/dive";
import {
  Bubbles,
  Cape,
  Gulls,
  Jellyfish,
  Lure,
  NightSky,
  Picture,
  School,
  Water,
  Worm,
} from "@/components/landing/scenery";
import { Letters } from "@/components/letters";
import { MapArt } from "@/components/map/map-art";
import { MeasureArt } from "@/components/measure/measure-art";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { Wave } from "@/components/wave";
import { speciesIds } from "@/data/catalog";
import { getCurrentUser } from "@/lib/auth";
import { cn } from "@/lib/utils";

// A dive: from the boat of Gobul, down its line, to the bottom of the sea.
export default async function LandingPage() {
  const t = await getTranslations("landing");
  const units = await getTranslations("measure");
  const format = await getFormatter();
  const user = await getCurrentUser();

  return (
    <Dive className="-mt-20 flex-1 overflow-x-clip bg-sand">
      <main>
        {/* The first screen has only the sky, a bit of water and Gobul. */}
        <section
          data-scene
          className="relative flex h-svh min-h-[36rem] flex-col bg-sky aside:min-h-80"
        >
          <div className="relative mx-auto grid min-h-0 w-full max-w-page flex-1 grid-rows-[auto_minmax(0,1fr)] gap-6 px-4 pt-[calc(5rem+2.5svh)] lg:px-10 aside:grid-cols-[1.1fr_1fr] aside:gap-x-10">
            <div className="relative z-2">
              <h1 className="w-fit text-[min(2.75rem,9vw)] leading-[1.04] sm:text-6xl aside:text-[min(5vw,10svh,7.5rem)]">
                {t.rich("title", {
                  line: (text) => (
                    <span className="block">
                      <Letters step={14}>{String(text)}</Letters>
                    </span>
                  ),
                })}
              </h1>
              <div className="mt-6 flex gap-3 sm:w-fit sm:gap-4 lg:mt-9">
                {user ? (
                  <Button size="lg" asChild>
                    <Link href="/feed">{t("enter")}</Link>
                  </Button>
                ) : (
                  <>
                    <Button
                      size="lg"
                      className="max-sm:flex-1 max-sm:px-3 max-xs:px-2 max-xs:text-base"
                      asChild
                    >
                      <Link href="/register">{t("signUp")}</Link>
                    </Button>
                    <Button
                      size="lg"
                      variant="secondary"
                      className="max-sm:flex-1 max-sm:px-3 max-xs:px-2 max-xs:text-base"
                      asChild
                    >
                      <Link href="/login">{t("logIn")}</Link>
                    </Button>
                  </>
                )}
              </div>
            </div>
            <Cape className="hidden h-full max-h-72 self-end lg:block" />
            <div className="relative min-h-0 aside:col-start-2 aside:row-span-2 aside:row-start-1">
              <NightSky />
              <Gulls />
              <Host label={t("mascot")} className="relative size-full" />
            </div>
          </div>
          <Wave className="relative -mt-7 h-7 shrink-0 text-water-1" />
          <div className="relative h-[15svh] shrink-0 bg-water-1" />
        </section>

        <Stop
          className="bg-water-1 text-ink"
          next="text-water-2"
          water={
            <>
              <School
                id="trachurus-trachurus"
                count={7}
                width={3.5}
                start={0.45}
                color="bg-water-2"
              />
              <Bubbles className="bottom-0 left-[18%]" />
            </>
          }
          art={<Lure />}
          title={t("logTitle")}
          text={t("logText")}
        />
        <Stop
          flip
          className="bg-water-2 text-ink"
          next="text-water-3"
          water={
            <School
              id="sarpa-salpa"
              count={5}
              width={5}
              seconds={60}
              start={0.3}
              color="bg-water-1"
            />
          }
          art={<Worm />}
          title={t("bestiaryTitle", { count: speciesIds.length })}
          text={t("bestiaryText")}
        />
        <Stop
          className="bg-water-3 text-white"
          next="text-water-4"
          water={
            <>
              <School
                id="lichia-amia"
                count={1}
                width={15}
                seconds={70}
                start={0.6}
                color="bg-water-4"
              />
              <Bubbles className="bottom-0 left-[30%]" />
            </>
          }
          art={
            <Picture>
              <MeasureArt />
              <p className="absolute right-[7%] bottom-[14%] rounded-full bg-white px-4 py-1 font-display text-xl font-semibold text-deep">
                {units("centimetres", { value: format.number(42.5) })}
              </p>
            </Picture>
          }
          title={t("measureTitle")}
          text={t("measureText")}
        />
        <Stop
          flip
          className="bg-water-4 text-white"
          next="text-water-5"
          water={
            <>
              <School
                id="scomber-scombrus"
                count={7}
                width={4.5}
                seconds={42}
                start={0.35}
                color="bg-water-3"
              />
              <Jellyfish className="top-0 left-[8%]" />
            </>
          }
          art={
            <Picture>
              <MapArt />
            </Picture>
          }
          title={t("privacyTitle")}
          text={t("privacyText")}
        />

        <section data-stop className="relative bg-water-5 text-white">
          <Water>
            <School
              id="sarda-sarda"
              count={3}
              width={5}
              seconds={55}
              start={0.4}
              color="bg-water-4"
            />
            <Jellyfish className="top-4 left-[62%]" />
            <Jellyfish className="top-16 left-[74%] w-9 [animation-delay:-1.4s]" />
            {/* The only light down here is his. */}
            <div
              data-theme="dark"
              className="absolute top-2 left-[6%] size-32 lg:left-[9%] lg:size-40"
            >
              <Character act="candil:idle" className="size-full" />
            </div>
          </Water>
          <div className="mx-auto flex max-w-page flex-col gap-10 px-4 lg:px-10">
            <Words title={t("streakTitle")} text={t("streakText")}>
              <Button size="lg" className="mt-7" asChild>
                {user ? (
                  <Link href="/feed">{t("enter")}</Link>
                ) : (
                  <Link href="/register">{t("signUp")}</Link>
                )}
              </Button>
            </Words>
            <LastChest className="z-2 -mb-12 size-56 self-center lg:-mt-40 lg:-mb-16 lg:size-80 lg:self-end xl:mr-24" />
          </div>
          <Wave className="h-8 text-sand" />
        </section>
      </main>
      <SiteFooter className="relative z-2 bg-sand text-ink" />
    </Dive>
  );
}

function Words({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children?: ReactNode;
}) {
  return (
    <div data-words className="relative z-2 max-w-xl max-lg:pr-5 2xl:max-w-3xl">
      <h2 className="text-4xl leading-[1.06] sm:text-5xl lg:text-6xl 2xl:text-7xl">
        <Letters onScroll>{title}</Letters>
      </h2>
      <p className="mt-4 text-lg text-pretty lg:mt-6 lg:text-xl 2xl:text-2xl">
        {text}
      </p>
      {children}
    </div>
  );
}

/** A stop on the way down: some open water and, under it, a picture with its
 *  text at one side. */
function Stop({
  water,
  art,
  flip,
  className,
  next,
  ...words
}: {
  water: ReactNode;
  art: ReactNode;
  flip?: boolean;
  className: string;
  next: string; // the colour of the water below
  title: string;
  text: string;
}) {
  return (
    <section data-stop className={cn("relative", className)}>
      <Water>{water}</Water>
      <div className="mx-auto grid max-w-page grid-cols-1 items-center gap-y-8 px-4 pb-14 lg:min-h-[62svh] lg:grid-cols-2 lg:gap-x-16 lg:px-10">
        <div
          data-art
          className={cn("@container relative z-2", !flip && "lg:order-last")}
        >
          {art}
        </div>
        <Words {...words} />
      </div>
      <Wave className={cn("h-7", next)} />
    </section>
  );
}
