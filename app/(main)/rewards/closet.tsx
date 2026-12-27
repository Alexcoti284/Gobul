"use client";

import { Check } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  startTransition,
  useOptimistic,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";

import { takeTitleAction, wearAction } from "@/actions/rewards";
import { ChestIcon } from "@/components/icons";
import { ItemArt } from "@/components/item-art";
import { Mission } from "@/components/missions";
import { PictureDialog } from "@/components/picture-dialog";
import { Pill } from "@/components/pill";
import { ProfileHero, type Look } from "@/components/profile-hero";
import { Progress } from "@/components/ui/progress";
import { Radio } from "@/components/ui/radio";
import {
  itemsOf,
  prizes,
  whoOf,
  type Belonging,
  type Item,
} from "@/data/rewards";
import { titleIds, titles, type Title } from "@/data/titles";
import type { Feats } from "@/db/queries/titles";
import type { Result } from "@/lib/action";
import { cn } from "@/lib/utils";

const tabs = ["skin", "hat", "banner", "frame", "title"] as const;
const gestures = ["catch", "hello", "record"] as const;

type ClosetProps = { look: Look; belongings: Belonging[]; feats: Feats };

// Your profile as others see it, and everything it can be dressed up with. What
// is still in a chest is a silhouette.
export function Closet({ look, belongings, feats }: ClosetProps) {
  const t = useTranslations();
  const wanted = useSearchParams().get("kit");
  const tab = tabs.find((tab) => tab === wanted) ?? tabs[0];
  const [worn, setWorn] = useOptimistic(look);
  const [changes, setChanges] = useState(0);
  const won = prizes.filter((item) => belongings.includes(item)).length;
  const progress = t("rewards.progress", { owned: won, total: prizes.length });

  const change = (part: Partial<Look>, send: () => Promise<Result<void>>) =>
    startTransition(async () => {
      setChanges((changes) => changes + 1);
      setWorn((worn) => ({ ...worn, ...part }));
      const result = await send();
      if (!result.ok) toast.error(t(`errors.${result.error}`));
    });

  const takeTitle = (title: Title | null) =>
    change({ title }, () => takeTitleAction(title));

  return (
    <section id="closet" className="mt-12">
      <h2 className="text-2xl lg:text-3xl">{t("rewards.wardrobe")}</h2>
      <p className="mt-1 max-w-prose text-pretty text-soft">
        {t("rewards.wardrobeText")}
      </p>

      <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,28rem)_minmax(0,1fr)] xl:gap-10">
        <div className="lg:sticky lg:top-8">
          <ProfileHero
            isPreview
            look={worn}
            act={`${whoOf(worn.skin)}:${changes ? gestures[(changes - 1) % gestures.length] : "idle"}`}
            picture={<PictureDialog user={worn} belongings={belongings} />}
          />
          <p className="mt-4 mb-2 font-extrabold">{progress}</p>
          <Progress value={(won / prizes.length) * 100} label={progress} />
        </div>

        <div>
          <fieldset className="mb-5 flex flex-wrap gap-2">
            <legend className="sr-only">{t("rewards.choose")}</legend>
            {tabs.map((name) => (
              <Pill
                key={name}
                type="radio"
                name="kit"
                checked={tab === name}
                onChange={() =>
                  window.history.replaceState(null, "", `?kit=${name}`)
                }
              >
                {t(`rewards.kinds.${name}`)}
              </Pill>
            ))}
          </fieldset>

          {tab === "title" ? (
            <fieldset className="grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-3">
              <legend className="sr-only">{t("rewards.kinds.title")}</legend>
              <Choice
                name={tab}
                isOwned
                isWorn={!worn.title}
                onChoose={() => takeTitle(null)}
                className="justify-center"
              >
                {t("rewards.noTitle")}
              </Choice>
              {titleIds.map((title) => (
                <Choice
                  key={title}
                  name={tab}
                  isOwned={feats[title] >= titles[title]}
                  isWorn={worn.title === title}
                  onChoose={() => takeTitle(title)}
                  className="px-4 text-left"
                >
                  <span className="mb-1 block text-base">
                    {t(`titles.${title}.name`)}
                  </span>
                  <Mission title={title} done={feats[title]} />
                </Choice>
              ))}
            </fieldset>
          ) : (
            <fieldset
              className={cn(
                "grid gap-3",
                tab === "banner"
                  ? "grid-cols-2 sm:grid-cols-3 xl:grid-cols-[repeat(auto-fill,minmax(12rem,1fr))]"
                  : "grid-cols-3 sm:grid-cols-4 lg:grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))]",
              )}
            >
              <legend className="sr-only">{t(`rewards.kinds.${tab}`)}</legend>
              {itemsOf(tab).map((item: Item) => {
                const isOwned = belongings.includes(item);
                return (
                  <Choice
                    key={item}
                    name={tab}
                    isOwned={isOwned}
                    isWorn={worn[tab] === item}
                    onChoose={() =>
                      change({ [tab]: item }, () => wearAction(item))
                    }
                    className="items-center text-center"
                  >
                    <ItemArt
                      item={item}
                      className={cn(
                        "mb-1 aspect-5/4 h-auto w-full",
                        !isOwned &&
                          "opacity-15 brightness-0 dark:opacity-20 dark:invert",
                      )}
                    />
                    {isOwned ? (
                      t(`items.${item}`)
                    ) : (
                      <>
                        <ChestIcon className="size-6" />
                        <span className="sr-only">{t("rewards.hidden")}</span>
                      </>
                    )}
                  </Choice>
                );
              })}
            </fieldset>
          )}
        </div>
      </div>
    </section>
  );
}

type ChoiceProps = {
  name: string;
  isOwned: boolean;
  isWorn: boolean;
  onChoose: () => void;
  className?: string;
  children: ReactNode;
};

function Choice({
  name,
  isOwned,
  isWorn,
  onChoose,
  className,
  children,
}: ChoiceProps) {
  const t = useTranslations("rewards");
  return (
    <label
      className={cn(
        "relative flex flex-col p-2 pb-3 text-sm leading-tight font-bold sm:p-3",
        isOwned
          ? "card cursor-pointer has-checked:bg-teal-2 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-sea-bright"
          : "rounded-sheet border-2 border-dashed border-edge",
        className,
      )}
    >
      <Radio
        name={name}
        checked={isWorn}
        disabled={!isOwned}
        onChange={onChoose}
      />
      {children}
      {isWorn && (
        <span className="absolute -top-2 -right-2 flex size-7 animate-pop items-center justify-center rounded-full border-2 border-deep bg-teal text-deep">
          <Check aria-hidden className="size-4" strokeWidth={4} />
          <span className="sr-only">{t("worn")}</span>
        </span>
      )}
    </label>
  );
}
