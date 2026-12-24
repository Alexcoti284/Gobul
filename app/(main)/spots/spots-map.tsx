"use client";

import L from "leaflet";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";

import { createMap, DEFAULT_VIEW } from "@/components/map/create-map";
import type { MapView } from "@/components/map/pick-map";
import type { SpotOnMap } from "@/db/queries/spots";

type SpotsMapProps = {
  spots: SpotOnMap[];
  selected?: SpotOnMap;
  onSelect: (id: string) => void;
  onMove: (view: MapView) => void;
};

const pinOf = (spot: SpotOnMap) =>
  spot.isMine ? (spot.isPublic ? "public" : "private") : "shared";

export default function SpotsMap({
  spots,
  selected,
  onSelect,
  onMove,
}: SpotsMapProps) {
  const t = useTranslations("map");
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map>(null);

  useEffect(() => {
    const created = createMap(container.current!, {
      zoomIn: t("zoomIn"),
      zoomOut: t("zoomOut"),
      attribution: t("attribution"),
    });
    map.current = created;
    created.on("moveend", () => {
      const { lat, lng } = created.getCenter().wrap();
      onMove({ lat, lng, zoom: created.getZoom() });
    });

    const own = spots.filter((spot) => spot.isMine);
    if (own.length > 0) {
      created.fitBounds(L.latLngBounds(own.map(({ lat, lng }) => [lat, lng])), {
        maxZoom: 13,
        padding: [40, 40],
        animate: false,
      });
    } else {
      created.setView(DEFAULT_VIEW.center, DEFAULT_VIEW.zoom);
    }
    return () => {
      created.remove();
    };
    // Only the first view depends on the spots.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const markers = spots.map((spot) => {
      const size = spot.id === selected?.id ? 1.5 : 1;
      const choose = () => onSelect(spot.id);
      return L.marker([spot.lat, spot.lng], {
        alt: spot.name,
        title: spot.name,
        zIndexOffset: size > 1 ? 1000 : 0,
        icon: L.icon({
          iconUrl: `/icons/pin-${pinOf(spot)}.svg`,
          iconSize: [36 * size, 44 * size],
          iconAnchor: [18 * size, 43 * size],
        }),
      })
        .on("click", choose)
        .on("keypress", ({ originalEvent }) => {
          if (["Enter", " "].includes(originalEvent.key)) choose();
        });
    });
    const group = L.layerGroup(markers).addTo(map.current!);
    return () => {
      group.remove();
    };
  }, [spots, selected, onSelect]);

  useEffect(() => {
    if (!selected) return;
    map.current?.setView(
      [selected.lat, selected.lng],
      Math.max(map.current.getZoom(), 13),
    );
  }, [selected]);

  return (
    <div
      ref={container}
      role="region"
      aria-label={t("label")}
      className="size-full bg-sea-1 font-sans!"
    />
  );
}
