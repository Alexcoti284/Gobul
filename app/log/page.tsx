import type { Metadata, Route } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { CloseLink } from "@/components/close-link";
import { CatchIcon, PastTripIcon, TripsIcon } from "@/components/icons";
import { Timer } from "@/components/timer";
import { Asks } from "@/components/wizard/asks";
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
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col px-4 pt-4 pb-10 lg:max-w-page lg:px-10 lg:pt-8">
      <CloseLink href="/feed" className="-ml-2" />
      <div className="mt-4 lg:mx-auto lg:mt-auto">
        <Asks>
          <h1 className="text-2xl sm:text-3xl">{t("title")}</h1>
        </Asks>
      </div>

      <ul
        className={cn(
          "mt-3 grid grid-cols-1 gap-5 lg:mt-8 lg:mb-auto lg:gap-6 lg:pb-16",
          trip ? "lg:grid-cols-4" : "lg:grid-cols-3",
        )}
      >
        {trip ? (
          <>
            <Choice
              main
              href={`/log/catch?trip=${trip.id}`}
              icon={<CatchIcon />}
              title={t("activeCatch")}
              text={<Timer since={trip.startedAt} />}
            />
            <Choice
              href={`/trips/${trip.id}`}
              icon={<TripsIcon />}
              title={t("activeTrip")}
            />
            <Choice
              href="/log/catch"
              icon={<CatchIcon />}
              title={t("catch")}
              text={t("catchText")}
            />
          </>
        ) : (
          <>
            <Choice
              main
              href="/log/catch"
              icon={<CatchIcon />}
              title={t("catch")}
              text={t("catchText")}
            />
            <Choice
              href="/log/trip"
              icon={<TripsIcon />}
              title={t("start")}
              text={t("startText")}
            />
          </>
        )}
        <Choice
          href="/log/past-trip"
          icon={<PastTripIcon />}
          title={t("past")}
          text={t("pastText")}
        />
      </ul>
    </main>
  );
}

type ChoiceProps<T extends string> = {
  href: Route<T>;
  icon: ReactNode;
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
          "flex h-full raised items-center gap-4 rounded-sheet p-5 lg:flex-col lg:justify-start lg:px-5 lg:py-10 lg:text-center 2xl:py-16 [&_svg]:size-14 lg:[&_svg]:size-24 2xl:[&_svg]:size-32",
          main
            ? "bg-teal text-deep [--pen:--theme(--color-deep)]"
            : "bg-card hover:bg-mist",
        )}
      >
        {icon}
        <span>
          <span className="block font-display text-xl leading-tight font-semibold lg:text-2xl 2xl:text-3xl">
            {title}
          </span>
          {text && (
            <span className="mt-0.5 block text-pretty 2xl:text-lg">{text}</span>
          )}
        </span>
      </Link>
    </li>
  );
}
