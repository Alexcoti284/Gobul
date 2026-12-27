import { MapPin, Settings, Shirt } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getFormatter, getTimeZone, getTranslations } from "next-intl/server";

import { BestiaryProgress } from "@/components/bestiary-progress";
import { CatchCard } from "@/components/catch-card";
import { FollowButton } from "@/components/follow-button";
import { PictureDialog } from "@/components/picture-dialog";
import { ProfileHero } from "@/components/profile-hero";
import { ShowMore } from "@/components/show-more";
import { StreakCard } from "@/components/streak-card";
import { Tabs } from "@/components/tabs";
import { TripCard } from "@/components/trip-card";
import { Button } from "@/components/ui/button";
import { getSpeciesCounts } from "@/db/queries/bestiary";
import { listCatches } from "@/db/queries/catches";
import { getBelongings, getStreak } from "@/db/queries/rewards";
import { listTrips } from "@/db/queries/trips";
import { getProfile, getProfileCounts } from "@/db/queries/users";
import { requireUser } from "@/lib/auth";

const PAGE = 20;

type Props = PageProps<"/u/[username]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await getProfile((await params).username))?.name };
}

export default async function ProfilePage({ params, searchParams }: Props) {
  const user = await requireUser();
  const profile = await getProfile((await params).username);
  if (!profile) notFound();

  const t = await getTranslations();
  const format = await getFormatter();
  const { tab, show: requested } = await searchParams;
  const onTrips = tab === "trips";
  const show = Math.min(Number(requested) || PAGE, 1000);
  const isMine = profile.id === user.id;
  const path = `/u/${profile.username}` as const;

  const page = { limit: show + 1 };
  const [belongings, counts, species, streak, trips, catches] =
    await Promise.all([
      isMine ? getBelongings(user.id) : undefined,
      getProfileCounts(user.id, profile.id),
      getSpeciesCounts(user.id, profile.id),
      getStreak(user.id, profile.id, await getTimeZone()),
      onTrips ? listTrips(user.id, profile.id, page) : [],
      onTrips ? [] : listCatches(user.id, { ownerId: profile.id }, page),
    ]);
  const total = onTrips ? trips.length : catches.length;

  return (
    <>
      <ProfileHero
        look={profile}
        picture={
          belongings && <PictureDialog user={profile} belongings={belongings} />
        }
        actions={
          isMine ? (
            <>
              <Button variant="secondary" size="icon" asChild>
                <Link href="/settings" aria-label={t("profile.edit")}>
                  <Settings aria-hidden />
                </Link>
              </Button>
              <Button variant="secondary" size="sm" asChild>
                <Link href="/rewards#closet">
                  <Shirt aria-hidden />
                  {t("profile.customise")}
                </Link>
              </Button>
            </>
          ) : (
            <FollowButton
              username={profile.username}
              isFollowed={counts.isFollowed}
            />
          )
        }
        aside={
          <dl className="mt-5 grid shrink-0 grid-cols-4 divide-x-2 divide-line border-t-2 border-line pt-4 text-center @4xl:mt-0 @4xl:border-0 @4xl:pt-0">
            {(["catches", "species", "followers", "following"] as const).map(
              (key) => (
                <div
                  key={key}
                  className="flex min-w-0 flex-col-reverse px-1 @4xl:px-6"
                >
                  <dt className="text-xs font-bold text-soft sm:text-sm">
                    {t(`profile.${key}`, { count: counts[key] })}
                  </dt>
                  <dd className="font-display text-2xl font-semibold sm:text-4xl">
                    {format.number(counts[key])}
                  </dd>
                </div>
              ),
            )}
          </dl>
        }
      >
        {profile.bio && (
          <p className="mt-3 max-w-prose break-words whitespace-pre-line">
            {profile.bio}
          </p>
        )}
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm font-bold text-soft">
          {profile.area && (
            <span className="inline-flex min-w-0 items-center gap-1">
              <MapPin aria-hidden className="size-4 shrink-0" />
              <span className="break-words">{profile.area}</span>
            </span>
          )}
          <span>
            {t("profile.since", {
              date: format.dateTime(profile.createdAt, {
                month: "long",
                year: "numeric",
              }),
            })}
          </span>
        </p>
      </ProfileHero>

      <div className="mt-6 gap-8 lg:grid lg:grid-cols-[20rem_minmax(0,1fr)] lg:items-start xl:grid-cols-[22rem_minmax(0,1fr)] xl:gap-10">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:sticky lg:top-8 lg:grid-cols-1">
          <StreakCard streak={streak} isMine={isMine} />
          <BestiaryProgress
            counts={species}
            href={isMine ? "/bestiary" : `${path}/bestiary`}
          />
        </div>

        <div className="mt-8 lg:mt-0">
          <Tabs
            label={t("profile.tabs")}
            tabs={[
              { href: path, label: t("trip.catches"), active: !onTrips },
              {
                href: `${path}?tab=trips`,
                label: t("trip.title"),
                active: onTrips,
              },
            ]}
          />
          {total === 0 && (
            <p className="mt-5 text-soft">
              {t(onTrips ? "profile.noTrips" : "profile.noCatches")}
            </p>
          )}
          <ul className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            {trips.slice(0, show).map((trip) => (
              <li key={trip.id}>
                <TripCard trip={trip} />
              </li>
            ))}
            {catches.slice(0, show).map((c) => (
              <li key={c.id}>
                <CatchCard catch={c} />
              </li>
            ))}
          </ul>
          {total > show && (
            <ShowMore
              href={`${path}?${onTrips ? "tab=trips&" : ""}show=${show + PAGE}`}
            />
          )}
        </div>
      </div>
    </>
  );
}
