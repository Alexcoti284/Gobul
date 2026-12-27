import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import type { Act } from "@/data/characters";
import { whoOf, type Banner, type Hat, type Skin } from "@/data/rewards";
import type { Title } from "@/data/titles";
import { cn } from "@/lib/utils";

import { Greeter } from "./greeter";
import { kitArt } from "./kit-art";
import { Letters } from "./letters";
import { UserAvatar, type Face } from "./ui/avatar";

/** How someone has dressed up their profile. */
export type Look = Face & {
  username: string;
  banner: Banner;
  title: Title | null;
  hat: Hat;
  skin: Skin;
};

type ProfileHeroProps = {
  look: Look;
  isPreview?: boolean; // where the page is about something else
  act?: Act;
  picture?: ReactNode; // instead of the plain one
  actions?: ReactNode;
  aside?: ReactNode; // next to the name or, without room, under everything
  children?: ReactNode;
};

const dark: Banner[] = ["moonlight", "depths"];

// The top of a profile: the background, whoever goes with them standing on its
// edge, and their picture. It follows its own width, so a preview fits anywhere.
export function ProfileHero({
  look,
  isPreview,
  act,
  picture = <UserAvatar user={look} className="size-full text-[1em]" />,
  actions,
  aside,
  children,
}: ProfileHeroProps) {
  const t = useTranslations("titles");
  const who = whoOf(look.skin);
  const Name = isPreview ? "p" : "h1";

  return (
    <section className="@container card">
      <div
        // The lines of whoever stands on it have to be seen by day and by night.
        data-theme={dark.includes(look.banner) ? "dark" : "light"}
        className="flex h-32 items-end justify-end rounded-[inherit] rounded-b-none border-b-2 border-pen bg-bottom bg-repeat-x pr-2 @xl:h-44 @xl:pr-6 @5xl:h-56 @5xl:pr-12"
        style={{
          backgroundImage: `url("${kitArt("banner", look.banner)}")`,
          backgroundSize: "auto 100%",
        }}
      >
        <Greeter
          act={act ?? `${who}:hello`}
          hat={look.hat}
          skin={look.skin}
          className={cn(
            "size-28 @xl:size-38 @5xl:size-48",
            // His chin is higher than the feet of the others.
            who === "gobul" && "translate-y-[3.5%]",
          )}
        />
      </div>
      <div className="px-4 pb-5 @xl:px-6 @5xl:px-10">
        <div className="flex items-start justify-between gap-4">
          <div className="relative -mt-12 mb-3 ml-1 size-24 text-4xl @xl:-mt-16 @xl:size-32 @xl:text-5xl">
            {picture}
          </div>
          <div className="flex gap-3 pt-4">{actions}</div>
        </div>
        <div className="@4xl:flex @4xl:items-end @4xl:justify-between @4xl:gap-10">
          <div className="min-w-0">
            <Name className="font-display text-3xl leading-tight font-semibold wrap-break-word @xl:text-4xl">
              <Letters>{look.name}</Letters>
            </Name>
            <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
              {look.title && (
                <span className="inked bg-sun px-2.5 text-sm font-extrabold text-deep [--pen:--theme(--color-deep)]">
                  {t(`${look.title}.name`)}
                </span>
              )}
              <span className="text-soft">@{look.username}</span>
            </p>
            {children}
          </div>
          {aside}
        </div>
      </div>
    </section>
  );
}
