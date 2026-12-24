import Link from "next/link";
import { getFormatter, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { GreetButton, LiveScene } from "@/components/landing/live-scene";
import {
  Afloat,
  Backdrop,
  Ground,
  Panorama,
  Rays,
  Stage,
} from "@/components/landing/stills";
import { Letters } from "@/components/letters";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { speciesIds } from "@/data/catalog";
import { getCurrentUser } from "@/lib/auth";
import { cn } from "@/lib/utils";

// The first screen has only the sky, a bit of water and Gobul. On a phone the
// boat goes under the title and takes the room that it leaves, and the water
// comes up to meet it. When the phone is long, the title grows. Next to the
// boat, it does not matter to it.
const firstScreen = cn(
  "[--screen:max(100svh,36rem)]",
  "[--title:min(2.6rem,9vw)] sm:[--title:3.75rem]",
  "long:[--title:min(14.4vw,calc((78.5svh-10.25rem-67.35vw)/4.16))]",
  "[--lines:2] long:[--lines:4]",
  "[--text:calc(10.25rem+2.5svh+var(--title)*1.04*var(--lines))]",
  "[--water:clamp(calc(var(--screen)*0.74),calc(var(--text)+68.4vw),calc(var(--screen)*0.81))]",
  "[--boat:min(100vw,calc((var(--water)-var(--text))*1.485))]",
  "aside:[--screen:max(100svh,20rem)] aside:[--title:min(5.4vw,10.4svh,6.25rem)]",
  "aside:[--water:calc(var(--screen)*0.81)] aside:[--boat:min(50vw,82svh,58rem)]",
);

// A dive: from the boat of Gobul, down its line, to the bottom of the sea.
export default async function LandingPage() {
  const t = await getTranslations("landing");
  const units = await getTranslations("measure");
  const format = await getFormatter();
  const user = await getCurrentUser();

  return (
    <LiveScene
      className={cn("-mt-20 flex-1 overflow-x-clip text-white", firstScreen)}
    >
      <div className="relative">
        <Backdrop />
        <Rays />

        <main>
          <section className="relative h-(--screen) text-ink">
            <Panorama
              name="sea"
              className="top-(--water) group-data-live/live:opacity-0"
            />
            <Afloat
              name="cape"
              className="left-[max(1rem,calc(50%-38rem))] mt-[calc(var(--boat)*-0.025)] hidden w-[calc(var(--boat)*0.47)] aside:block"
            />
            <Afloat
              name="boat"
              className="left-1/2 w-(--boat) -translate-x-1/2 aside:right-[max(1.5rem,calc((100%-74rem)/2))] aside:left-auto aside:translate-x-0"
            >
              <GreetButton
                label={t("mascot")}
                className="absolute bottom-[12%] left-[8%] h-[58%] w-[62%]"
              />
            </Afloat>
            <div className="relative mx-auto max-w-[74rem] px-4 pt-[calc(5rem+2.5svh)] lg:px-10">
              <h1
                data-words
                className="w-fit text-(length:--title) leading-[1.04]"
              >
                {t.rich("title", {
                  line: (text) => (
                    <span className="block">
                      <Letters step={14}>{String(text)}</Letters>
                    </span>
                  ),
                })}
              </h1>
              <div
                data-words
                className="mt-6 flex gap-3 sm:w-fit sm:gap-4 lg:mt-9"
              >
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

          <section className="mx-auto flex max-w-[74rem] flex-col px-4 pt-14 lg:min-h-[96svh] lg:px-10">
            <Words title={t("streakTitle")} text={t("streakText")} />
            <Stage
              name="chest"
              className="mt-auto w-full max-w-[min(38rem,72svh)] self-center pt-16 lg:mr-14 lg:self-end"
            />
          </section>
        </main>
      </div>

      <Ground>
        <SiteFooter />
      </Ground>
    </LiveScene>
  );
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
