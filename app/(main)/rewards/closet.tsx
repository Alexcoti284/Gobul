"use client";

import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { startTransition, useOptimistic, useState } from "react";
import { toast } from "sonner";

import { wearAction } from "@/actions/rewards";
import { Character } from "@/components/character";
import { ChestIcon } from "@/components/icons";
import { ItemArt } from "@/components/item-art";
import { Progress } from "@/components/ui/progress";
import { useWardrobe } from "@/components/wardrobe";
import { hats, isHat, skins, type Item } from "@/data/rewards";
import { cn } from "@/lib/utils";

const acts = ["gobul:catch", "gobul:hello", "gobul:record"] as const;
const total = hats.length + skins.length;

// Everything your Gobul can wear. What is still in a chest is a silhouette.
export function Closet({ owned }: { owned: Item[] }) {
  const t = useTranslations();
  const [outfit, setOutfit] = useOptimistic(useWardrobe());
  const [changes, setChanges] = useState(0);
  const all: Item[] = [hats[0], skins[0], ...owned];
  const progress = t("rewards.progress", { owned: all.length, total });

  const putOn = (item: Item) =>
    startTransition(async () => {
      setChanges((changes) => changes + 1);
      setOutfit((outfit) =>
        isHat(item) ? { ...outfit, hat: item } : { ...outfit, skin: item },
      );
      const result = await wearAction(item);
      if (!result.ok) toast.error(t(`errors.${result.error}`));
    });

  const choices = (kind: "hat" | "skin", items: readonly Item[]) =>
    items.map((item) => (
      <Choice
        key={item}
        name={kind}
        item={item}
        isOwned={all.includes(item)}
        isWorn={outfit[kind] === item}
        onChoose={() => putOn(item)}
      />
    ));

  return (
    <section className="mt-12">
      <h2 className="text-2xl lg:text-3xl">{t("rewards.wardrobe")}</h2>
      <p className="mt-1 max-w-prose text-pretty text-soft">
        {t("rewards.wardrobeText")}
      </p>

      <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-[20rem_minmax(0,1fr)] xl:gap-10">
        <div className="lg:sticky lg:top-8">
          <div className="flex justify-center rounded-sheet border-2 border-pen bg-sea-1 p-4">
            <Character
              act={changes ? acts[(changes - 1) % acts.length] : "gobul:idle"}
              hat={outfit.hat}
              skin={outfit.skin}
              className="size-56 lg:size-64"
            />
          </div>
          <p className="mt-4 mb-2 font-extrabold">{progress}</p>
          <Progress value={(all.length / total) * 100} label={progress} />
        </div>

        <div className="flex flex-col gap-8">
          <fieldset>
            <legend className="mb-3 font-display text-xl font-semibold">
              {t("rewards.hats")}
            </legend>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))]">
              {choices("hat", hats)}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-3 font-display text-xl font-semibold">
              {t("rewards.skins")}
            </legend>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {choices("skin", skins)}
            </div>
          </fieldset>
        </div>
      </div>
    </section>
  );
}

type ChoiceProps = {
  name: string;
  item: Item;
  isOwned: boolean;
  isWorn: boolean;
  onChoose: () => void;
};

function Choice({ name, item, isOwned, isWorn, onChoose }: ChoiceProps) {
  const t = useTranslations();
  return (
    <label
      className={cn(
        "relative flex card flex-col items-center p-2 pb-3 text-center text-sm leading-tight font-bold sm:p-3 sm:pb-4",
        isOwned
          ? "cursor-pointer has-checked:bg-teal-2 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-sea-bright"
          : "pointer-events-none border-dashed border-edge bg-transparent",
      )}
    >
      <input
        type="radio"
        name={name}
        checked={isWorn}
        disabled={!isOwned}
        onChange={onChoose}
        className="sr-only"
      />
      <ItemArt
        item={item}
        className={cn(
          "h-auto w-full max-w-36",
          !isOwned && "opacity-15 brightness-0 dark:opacity-20 dark:invert",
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
      {isWorn && (
        <span className="absolute -top-2 -right-2 flex size-7 animate-pop items-center justify-center rounded-full border-2 border-deep bg-teal text-deep">
          <Check aria-hidden className="size-4" strokeWidth={4} />
          <span className="sr-only">{t("rewards.worn")}</span>
        </span>
      )}
    </label>
  );
}
