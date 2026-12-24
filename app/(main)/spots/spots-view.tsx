"use client";

import { Globe, Lock, Pencil, Plus, X } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useCallback, useRef, useState } from "react";

import { deleteSpotAction } from "@/actions/spots";
import { ConfirmDelete } from "@/components/confirm-delete";
import { EmptyState } from "@/components/empty-state";
import type { MapView } from "@/components/map/pick-map";
import { SpotDialog } from "@/components/map/spot-dialog";
import { Place } from "@/components/place";
import { Button } from "@/components/ui/button";
import type { SpotOnMap } from "@/db/queries/spots";
import { focusOnMount } from "@/lib/focus";

// Leaflet only works in the browser.
const SpotsMap = dynamic(() => import("./spots-map"), { ssr: false });

type SpotsViewProps = { spots: SpotOnMap[]; initialId?: string };

export function SpotsView({ spots, initialId }: SpotsViewProps) {
  const t = useTranslations();
  const [selectedId, setSelectedId] = useState(initialId);
  const selected = spots.find((spot) => spot.id === selectedId);
  const own = spots.filter((spot) => spot.isMine);
  const mapBox = useRef<HTMLDivElement>(null);
  const view = useRef<MapView>(undefined);

  const select = useCallback((id?: string) => {
    setSelectedId(id);
    // Going back to this page opens the same spot.
    window.history.replaceState(null, "", id ? `?spot=${id}` : "/spots");
  }, []);
  const onMove = useCallback((moved: MapView) => {
    view.current = moved;
  }, []);

  return (
    <>
      <Place name="islands" act="remo:idle" title={t("spots.title")} low>
        <SpotDialog start={() => view.current} onSaved={select}>
          <Button>
            <Plus aria-hidden strokeWidth={3} />
            {t("common.add")}
          </Button>
        </SpotDialog>
      </Place>

      <div className="mt-5 gap-6 lg:grid lg:grid-cols-[1fr_17rem] xl:grid-cols-[1fr_20rem]">
        <div
          ref={mapBox}
          className="relative isolate h-[56dvh] min-h-96 scroll-mt-4 overflow-hidden rounded-3xl border-[1.5px] border-edge bg-sea-1 lg:h-[calc(100dvh-17.5rem)]"
        >
          <SpotsMap
            spots={spots}
            selected={selected}
            onSelect={select}
            onMove={onMove}
          />
          {selected && (
            <Details
              key={selected.id}
              spot={selected}
              onClose={() => select()}
            />
          )}
        </div>

        <section className="mt-8 lg:mt-0">
          {own.length === 0 ? (
            <EmptyState
              act="remo:lost"
              title={t("spots.emptyTitle")}
              text={t("spots.emptyText")}
            />
          ) : (
            <>
              <h2 className="text-xl">{t("spots.yours")}</h2>
              <ul className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
                {own.map((spot) => (
                  <li key={spot.id}>
                    <button
                      type="button"
                      aria-pressed={spot.id === selectedId}
                      onClick={() => {
                        select(spot.id);
                        mapBox.current?.scrollIntoView({ block: "nearest" });
                      }}
                      className="w-full cursor-pointer card px-4 py-3 text-left transition-colors hover:border-teal aria-pressed:border-teal-edge aria-pressed:bg-teal-1"
                    >
                      <span className="block font-bold break-words">
                        {spot.name}
                      </span>
                      <span className="mt-0.5 flex flex-wrap items-center gap-x-3 text-sm font-semibold text-soft">
                        <Visibility isPublic={spot.isPublic} />
                        <span>
                          {t("units.catches", { count: spot.catches })}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>
    </>
  );
}

function Visibility({ isPublic }: { isPublic: boolean }) {
  const t = useTranslations("spots");
  const Icon = isPublic ? Globe : Lock;
  return (
    <span className="inline-flex items-center gap-1.5">
      <Icon aria-hidden className="size-4 shrink-0" />
      {t(isPublic ? "everyone" : "onlyYou")}
    </span>
  );
}

function Details({ spot, onClose }: { spot: SpotOnMap; onClose: () => void }) {
  const t = useTranslations();
  return (
    <div className="absolute inset-x-3 bottom-6 z-[1000] max-h-[calc(100%-2.25rem)] animate-pop overflow-y-auto rounded-3xl bg-card p-4 shadow-lg shadow-shade/30 sm:right-auto sm:w-80">
      <h2
        ref={focusOnMount}
        tabIndex={-1}
        className="pr-10 text-xl break-words outline-none"
      >
        {spot.name}
      </h2>
      <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-sm font-semibold text-soft">
        {spot.isMine ? (
          <Visibility isPublic={spot.isPublic} />
        ) : (
          <Link
            href={`/u/${spot.user.username}`}
            className="text-teal-dark underline underline-offset-4"
          >
            {spot.user.name}
          </Link>
        )}
        <span>{t("units.catches", { count: spot.catches })}</span>
      </p>
      {spot.notes && (
        <p className="mt-2 break-words whitespace-pre-line">{spot.notes}</p>
      )}
      {spot.isMine && (
        <div className="mt-3 flex flex-wrap gap-3">
          <SpotDialog spot={spot}>
            <Button variant="secondary" size="sm">
              <Pencil aria-hidden />
              {t("common.edit")}
            </Button>
          </SpotDialog>
          <ConfirmDelete
            label={t("common.delete")}
            title={t("spots.deleteTitle")}
            text={t("spots.deleteText")}
            action={deleteSpotAction.bind(null, spot.id)}
          />
        </div>
      )}
      <button
        type="button"
        onClick={onClose}
        aria-label={t("common.close")}
        className="absolute top-2 right-2 flex size-11 cursor-pointer items-center justify-center rounded-full text-soft hover:bg-mist"
      >
        <X className="size-5" strokeWidth={3} />
      </button>
    </div>
  );
}
