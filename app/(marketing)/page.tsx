import Link from "next/link";
import { getFormatter, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { Greeter } from "@/components/greeter";
import { GreetButton, LiveScene } from "@/components/landing/live-scene";
import {
  Backdrop,
  Boat,
  Panorama,
  Rays,
  Stage,
} from "@/components/landing/stills";
import { Letters } from "@/components/letters";
import { Scenery, Shore } from "@/components/place";
import { Button } from "@/components/ui/button";
import { speciesIds } from "@/data/catalog";
import type { Act } from "@/data/characters";
import { getCurrentUser } from "@/lib/auth";
import { cn } from "@/lib/utils";

const crew: [Act, string][] = [
  ["remo:hello", "size-24 sm:size-36 lg:size-48"],
  ["gobul:hello", "size-32 sm:size-48 lg:size-64"],
  ["gavina:hello", "size-26 sm:size-40 lg:size-52"],
  ["cranc:hello", "size-24 sm:size-36 lg:size-44"],
];

// A dive: from the boat of Gobul, down its line, to the bottom of the sea.
export default async function LandingPage() {
  const t = await getTranslations("landing");
  const units = await getTranslations("measure");
  const format = await getFormatter();
  const user = await getCurrentUser();

  return (
    <>
      <LiveScene className="-mt-20 overflow-x-clip text-white [--boat:max(18rem,min(104vw,62svh))] [--floor:calc(max(100vw,var(--boat)*3.184)/15)] [--screen:max(100svh,36rem)] [--water:calc(var(--screen)*0.81)] lg:[--boat:min(50vw,82svh,58rem)]">
        <Backdrop />
        <Rays />

        {/* Only the sky, a bit of water and Gobul fit in the first screen. */}
        <section className="h-(--screen) text-ink">
          <Panorama
            name="sea"
            className="top-(--water) group-data-live/live:opacity-0"
          />
          <div className="mx-auto max-w-[74rem] px-4 pt-[calc(5rem+2svh)] lg:px-10 lg:pt-[calc(5rem+4svh)]">
            <h1 className="text-[min(2.6rem,9vw)] leading-[1.04] sm:text-6xl lg:text-[min(5.4vw,10.4svh,6.25rem)]">
              {t.rich("title", {
                line: (text) => (
                  <span className="block">
                    <Letters step={14}>{String(text)}</Letters>
                  </span>
                ),
              })}
            </h1>
            <Ways className="mt-6 lg:mt-9" isMember={!!user} />
          </div>
          <Boat className="left-1/2 -ml-[calc(var(--boat)*0.47)] lg:right-[max(1.5rem,calc((100%-74rem)/2))] lg:left-auto lg:ml-0">
            <GreetButton
              label={t("mascot")}
              className="absolute bottom-[12%] left-[8%] h-[58%] w-[62%]"
            />
          </Boat>
        </section>

        <Beat
          stage={<Stage name="lure" />}
          title={t("logTitle")}
          text={t("logText")}
        />
        <Beat
          flip
          stage={<Stage name="worm" />}
          title={t("bestiaryTitle", { count: speciesIds.length })}
          text={t("bestiaryText")}
        />
        <Beat
          stage={
            <Stage name="board">
              <p className="absolute top-[63.5%] left-[39%] -translate-x-1/2 rounded-lg bg-white px-[0.5em] font-display text-[clamp(1.05rem,2.6cqw,1.6rem)] font-bold text-deep">
                {units("centimetres", { value: format.number(42.5) })}
              </p>
            </Stage>
          }
          title={t("measureTitle")}
          text={t("measureText")}
        />

        <section className="grid grid-cols-1 items-center gap-y-6 pt-14 pb-20 lg:min-h-[80svh] lg:grid-cols-[57vw_1fr]">
          <Stage name="spot" />
          <div className="px-4 lg:pr-[max(2.5rem,calc((100vw-74rem)/2+2.5rem))] lg:pl-10">
            <Words title={t("privacyTitle")} text={t("privacyText")} />
          </div>
        </section>

        <section className="relative flex flex-col lg:min-h-[112svh]">
          <div data-ground className="absolute inset-x-0 bottom-0 h-(--floor)">
            <Panorama
              name="seabed"
              className="top-0 group-data-[live=all]/live:opacity-0"
            />
            <Shore className="h-12 lg:h-16" />
          </div>
          <div className="mx-auto w-full max-w-[74rem] px-4 pt-14 lg:px-10">
            <Words title={t("streakTitle")} text={t("streakText")} />
          </div>
          <div className="mx-auto mt-auto flex w-full max-w-[74rem] justify-center px-4 pt-16 pb-(--floor) lg:justify-end lg:px-24">
            <Stage name="chest" className="w-full max-w-[min(38rem,72svh)]" />
          </div>
        </section>
      </LiveScene>

      <section className="relative -mt-px overflow-x-clip bg-linear-to-b from-paper to-sky pt-10 text-center lg:pt-16">
        <div className="mx-auto max-w-[74rem] px-4">
          <h2 className="text-4xl sm:text-5xl lg:text-6xl">
            <Letters onScroll>{t("crewTitle")}</Letters>
          </h2>
          <p className="mt-3 text-lg lg:text-xl">{t("crewText")}</p>
          <Ways className="mt-7 justify-center" isMember={!!user} />
        </div>
        <div className="relative h-72 sm:h-96 lg:h-124">
          <Scenery name="beach" className="mask-t-from-80%" />
          <div className="absolute inset-x-0 bottom-2 flex items-end justify-center lg:bottom-6">
            {crew.map(([act, size]) => (
              <Greeter key={act} act={act} className={cn("-mx-1.5", size)} />
            ))}
          </div>
        </div>
      </section>
    </>
  );

  function Ways({
    className,
    isMember,
  }: {
    className: string;
    isMember: boolean;
  }) {
    return (
      <div className={cn("flex gap-3 sm:gap-4", className)}>
        {isMember ? (
          <Button size="lg" asChild>
            <Link href="/feed">{t("enter")}</Link>
          </Button>
        ) : (
          <>
            <Button size="lg" className="max-sm:flex-1 max-sm:px-3" asChild>
              <Link href="/register">{t("signUp")}</Link>
            </Button>
            <Button
              size="lg"
              variant="secondary"
              className="max-sm:flex-1 max-sm:px-3"
              asChild
            >
              <Link href="/login">{t("logIn")}</Link>
            </Button>
          </>
        )}
      </div>
    );
  }
}

function Words({ title, text }: { title: string; text: string }) {
  return (
    <div data-words className="max-w-xl">
      <h2 className="text-4xl leading-[1.06] sm:text-5xl lg:text-6xl">
        <Letters onScroll>{title}</Letters>
      </h2>
      <p className="mt-4 text-lg text-pretty lg:mt-6 lg:text-xl">{text}</p>
    </div>
  );
}

/** A stop on the way down, with its text at one side. */
function Beat({
  stage,
  flip,
  ...words
}: {
  stage: ReactNode;
  flip?: boolean;
  title: string;
  text: string;
}) {
  return (
    <section className="mx-auto grid max-w-[74rem] grid-cols-1 items-center gap-y-6 px-4 py-14 lg:min-h-[84svh] lg:grid-cols-12 lg:gap-x-10 lg:px-10">
      <div
        className={cn(
          "@container lg:row-start-1",
          flip ? "lg:col-span-7" : "lg:col-span-7 lg:col-start-6",
        )}
      >
        {stage}
      </div>
      <div
        className={cn(
          "lg:row-start-1",
          flip ? "lg:col-span-5" : "lg:col-span-5 lg:col-start-1",
        )}
      >
        <Words {...words} />
      </div>
    </section>
  );
}
