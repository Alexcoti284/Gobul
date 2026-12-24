import type { Metadata, Route } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { CloseLink } from "@/components/close-link";
import { Icon } from "@/components/icon";
import { Scenery, Shore } from "@/components/place";
import { Timer } from "@/components/timer";
import { Asks } from "@/components/wizard/asks";
import type { IconName } from "@/data/icons";
import { getActiveTrip } from "@/db/queries/trips";
import { requireUser } from "@/lib/auth";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("nav"))("log") };
}

export default async function LogPage() {
  const user = await requireUser();
  const t = await getTranslations("log");
  const trip = await getActiveTrip(user.id);

  return (
    <main className="flex-1">
      <div className="relative h-48 lg:h-[42dvh]">
        <Scenery name="pier" />
        <Shore />
        <CloseLink
          href="/feed"
          className="absolute top-4 left-4 bg-card text-ink lg:top-8 lg:left-8"
        />
      </div>
      <div className="relative mx-auto -mt-20 max-w-xl px-4 pb-10 lg:max-w-5xl lg:px-10">
        <div className="lg:mx-auto lg:max-w-md">
          <Asks>
            <h1 className="text-2xl sm:text-3xl">{t("title")}</h1>
          </Asks>
        </div>

        <ul
          className={cn(
            "mt-3 grid grid-cols-1 gap-5 lg:mt-6 lg:gap-6",
            trip ? "lg:grid-cols-4" : "lg:grid-cols-3",
          )}
        >
          {trip ? (
            <>
              <Choice
                main
                href={`/log/catch?trip=${trip.id}`}
                icon="catch"
                title={t("activeCatch")}
                text={<Timer since={trip.startedAt} />}
              />
              <Choice
                href={`/trips/${trip.id}`}
                icon="boat"
                title={t("activeTrip")}
              />
              <Choice
                href="/log/catch"
                icon="rod"
                title={t("catch")}
                text={t("catchText")}
              />
            </>
          ) : (
            <>
              <Choice
                main
                href="/log/catch"
                icon="catch"
                title={t("catch")}
                text={t("catchText")}
              />
              <Choice
                href="/log/trip"
                icon="boat"
                title={t("start")}
                text={t("startText")}
              />
            </>
          )}
          <Choice
            href="/log/past-trip"
            icon="calendar"
            title={t("past")}
            text={t("pastText")}
          />
        </ul>
      </div>
    </main>
  );
}

type ChoiceProps<T extends string> = {
  href: Route<T>;
  icon: IconName;
  title: string;
  text?: ReactNode;
  main?: boolean;
};

function Choice<T extends string>({
  href,
  icon,
  title,
  text,
  main,
}: ChoiceProps<T>) {
  return (
    <li>
      <Link
        href={href}
        className={cn(
          "flex h-full raised items-center gap-4 rounded-3xl p-4 lg:flex-col lg:justify-start lg:gap-4 lg:px-5 lg:pt-6 lg:pb-8 lg:text-center",
          main
            ? "bg-teal faceted text-deep [--edge:--theme(--color-teal-edge)]"
            : "border-2 border-edge bg-card [--edge:--theme(--color-edge)] hover:bg-mist",
        )}
      >
        <Icon name={icon} className="size-18 lg:size-32" />
        <span>
          <span className="block font-display text-xl leading-tight font-bold lg:text-2xl">
            {title}
          </span>
          {text && <span className="mt-0.5 block text-pretty">{text}</span>}
        </span>
      </Link>
    </li>
  );
}
