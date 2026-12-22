import { CalendarPlus, Fish, Sailboat } from "lucide-react";
import type { Metadata, Route } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { CloseLink } from "@/components/close-link";
import { Timer } from "@/components/timer";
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
    <main className="mx-auto w-full max-w-xl flex-1 px-4 pt-4 pb-10 lg:pt-10">
      <CloseLink href="/feed" />
      <h1 className="mt-4 text-3xl">{t("title")}</h1>

      <ul className="mt-8 flex flex-col gap-5">
        {trip ? (
          <>
            <Choice
              main
              href={`/log/catch?trip=${trip.id}`}
              icon={<Fish />}
              title={t("activeCatch")}
              text={<Timer since={trip.startedAt} />}
            />
            <Choice
              href={`/trips/${trip.id}`}
              icon={<Sailboat />}
              title={t("activeTrip")}
            />
            <Choice
              href="/log/catch"
              icon={<Fish />}
              title={t("catch")}
              text={t("catchText")}
            />
          </>
        ) : (
          <>
            <Choice
              main
              href="/log/catch"
              icon={<Fish />}
              title={t("catch")}
              text={t("catchText")}
            />
            <Choice
              href="/log/trip"
              icon={<Sailboat />}
              title={t("start")}
              text={t("startText")}
            />
          </>
        )}
        <Choice
          href="/log/past-trip"
          icon={<CalendarPlus />}
          title={t("past")}
          text={t("pastText")}
        />
      </ul>
    </main>
  );
}

function Choice<T extends string>({
  href,
  icon,
  title,
  text,
  main,
}: {
  href: Route<T>;
  icon: React.ReactNode;
  title: string;
  text?: React.ReactNode;
  main?: boolean;
}) {
  return (
    <li>
      <Link
        href={href}
        className={cn(
          "flex raised items-center gap-4 rounded-3xl p-5 [&_svg]:size-9 [&_svg]:shrink-0",
          main
            ? "bg-turquoise [--edge:var(--color-turquoise-edge)]"
            : "border-2 border-sand-3 bg-white [--edge:var(--color-sand-3)] hover:bg-sand-1",
        )}
      >
        {icon}
        <span>
          <span className="block font-display text-xl font-semibold">
            {title}
          </span>
          {text && <span className="block font-semibold">{text}</span>}
        </span>
      </Link>
    </li>
  );
}
