import { Clock, MapPin, MessageCircle, Sailboat, Waves } from "lucide-react";
import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";

import type { Post as PostData } from "@/db/queries/feed";

import { Author } from "./author";
import { CatchCard } from "./catch-card";
import { LikeButton } from "./like-button";
import { Duration } from "./measures";
import { SpotName } from "./spot-name";

const MAX_CATCHES = 3;

// A trip or a loose catch in the feed.
export function Post({ post, now }: { post: PostData; now: Date }) {
  const t = useTranslations();
  const format = useFormatter();
  const { trip, catches } = post;
  const href = trip
    ? (`/trips/${post.id}` as const)
    : (`/catches/${post.id}` as const);
  const photos = catches.filter(({ photo }) => photo);

  return (
    <article className="rounded-3xl border-2 border-sand-2 bg-card p-4 xl:p-5">
      <Author
        user={post.user}
        detail={format.relativeTime(post.postedAt, now)}
      />

      {photos.length > 0 && (
        <ul className="-mx-4 mt-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4">
          {photos.map((c) => (
            <li
              key={c.id}
              className={`shrink-0 snap-start ${photos.length > 1 ? "w-4/5" : "w-full"}`}
            >
              <Link href={`/catches/${c.id}`} className="block rounded-2xl">
                {/* eslint-disable-next-line @next/next/no-img-element -- needs the cookie */}
                <img
                  src={`/api/photos/${c.photo}`}
                  alt={t("catch.photoAlt", {
                    species: t(`species.${c.speciesId}`),
                  })}
                  loading="lazy"
                  className="aspect-4/3 max-h-[60dvh] w-full rounded-2xl bg-sea-1 object-cover"
                />
              </Link>
            </li>
          ))}
        </ul>
      )}

      {trip && (
        <Link
          href={href}
          className="mt-4 flex w-fit items-center gap-2 rounded-lg font-display text-lg font-semibold hover:underline hover:underline-offset-4"
        >
          <Sailboat aria-hidden className="size-5 text-turquoise-dark" />
          {t("feed.trip", {
            date: format.dateTime(trip.startedAt, {
              day: "numeric",
              month: "long",
            }),
          })}
        </Link>
      )}
      <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-sm font-bold [&>li]:flex [&>li]:min-w-0 [&>li]:items-center [&>li]:gap-1.5 [&>li>svg]:size-4 [&>li>svg]:shrink-0 [&>li>svg]:text-soft">
        {trip?.endedAt && (
          <li>
            <Clock aria-hidden />
            <Duration from={trip.startedAt} to={trip.endedAt} />
          </li>
        )}
        {trip?.modality && (
          <li>
            <Waves aria-hidden />
            {t(`modality.${trip.modality}`)}
          </li>
        )}
        {post.spot && (
          <li>
            <MapPin aria-hidden />
            <SpotName spot={post.spot} link />
          </li>
        )}
      </ul>
      {trip?.notes && (
        <p className="mt-3 line-clamp-4 break-words whitespace-pre-line">
          {trip.notes}
        </p>
      )}

      {catches.length > 0 ? (
        <ul className="mt-3 divide-y-2 divide-sand-1 border-y-2 border-sand-1">
          {catches.slice(0, MAX_CATCHES).map((c) => (
            <li key={c.id}>
              <CatchCard catch={{ ...c, photo: null }} inPost />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-soft">{t("trip.blankTitle")}</p>
      )}
      {catches.length > MAX_CATCHES && (
        <Link
          href={href}
          className="mt-2 inline-flex min-h-11 items-center font-extrabold text-turquoise-dark"
        >
          {t("feed.moreCatches", { count: catches.length - MAX_CATCHES })}
        </Link>
      )}

      <div className="mt-3 -mb-1 -ml-3 flex items-center gap-1">
        <LikeButton
          target={{ type: post.type, id: post.id }}
          liked={post.liked}
          likes={post.likes}
        />
        <Link
          href={`${href}#comments`}
          className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 font-extrabold text-soft hover:bg-sand-1"
        >
          <MessageCircle aria-hidden className="size-6" strokeWidth={2.5} />
          <span aria-hidden>{format.number(post.comments)}</span>
          <span className="sr-only">
            {t("social.commentCount", { count: post.comments })}
          </span>
        </Link>
      </div>
    </article>
  );
}
