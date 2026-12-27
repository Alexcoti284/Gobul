import { useTranslations } from "next-intl";

import { titleIds, titles, type Title } from "@/data/titles";
import type { Feats } from "@/db/queries/titles";

import { Progress } from "./ui/progress";

/** What a title asks for and how much of it is done. */
export function Mission({ title, done }: { title: Title; done: number }) {
  const t = useTranslations();
  const goal = titles[title];
  const progress = t("rewards.done", { done: Math.min(done, goal), goal });
  return (
    <>
      <span className="block text-sm font-medium text-soft">
        {t(`titles.${title}.goal`, { count: goal })}
      </span>
      {done < goal && (
        <span className="mt-2 flex items-center gap-3">
          <Progress
            value={(done / goal) * 100}
            label={progress}
            className="h-3.5 flex-1"
          />
          <span className="text-sm font-bold whitespace-nowrap">
            {progress}
          </span>
        </span>
      )}
    </>
  );
}

// The titles that are closest.
export function Missions({ feats }: { feats: Feats }) {
  const t = useTranslations();
  const next = titleIds
    .filter((title) => feats[title] < titles[title])
    .toSorted((a, b) => feats[b] / titles[b] - feats[a] / titles[a])
    .slice(0, 3);

  return (
    <section className="card p-5">
      <h2 className="text-xl">{t("rewards.missions")}</h2>
      {next.length === 0 && (
        <p className="mt-2 text-soft">{t("rewards.missionsDone")}</p>
      )}
      <ul className="mt-3 flex flex-col gap-4">
        {next.map((title) => (
          <li key={title}>
            <h3 className="font-sans font-extrabold">
              {t(`titles.${title}.name`)}
            </h3>
            <Mission title={title} done={feats[title]} />
          </li>
        ))}
      </ul>
    </section>
  );
}
