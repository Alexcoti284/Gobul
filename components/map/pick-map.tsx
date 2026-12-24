"use client";

import type { Map } from "leaflet";
import { LocateFixed } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

import { createMap, DEFAULT_VIEW } from "./create-map";

export type MapView = { lat: number; lng: number; zoom?: number };

// The pin stays in the middle and the map moves under it: easy with a thumb,
// and with the arrow keys too.
export default function PickMap({ start }: { start?: MapView }) {
  const t = useTranslations("map");
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<Map>(null);
  const [place, setPlace] = useState(start);
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    const created = createMap(container.current!, {
      zoomIn: t("zoomIn"),
      zoomOut: t("zoomOut"),
      attribution: t("attribution"),
    });
    map.current = created;
    created.on("moveend", () => {
      const { lat, lng } = created.getCenter().wrap();
      setPlace({ lat, lng });
    });
    created.setView(
      start ? [start.lat, start.lng] : DEFAULT_VIEW.center,
      start ? (start.zoom ?? 15) : DEFAULT_VIEW.zoom,
    );
    return () => {
      created.remove();
    };
    // The first place is only where the map starts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function locate() {
    const failed = () => {
      setLocating(false);
      toast.error(t("locateFailed"));
    };
    if (!navigator.geolocation) return failed();
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating(false);
        map.current?.setView([coords.latitude, coords.longitude], 17);
      },
      failed,
      { enableHighAccuracy: true, timeout: 15_000 },
    );
  }

  return (
    <div>
      <p id="pick-map-hint" className="mb-2 text-sm font-semibold text-soft">
        {t("pickHint")}
      </p>
      <div className="relative isolate overflow-hidden rounded-3xl border-2 border-field">
        <div
          ref={container}
          role="application"
          aria-label={t("label")}
          aria-describedby="pick-map-hint"
          className="h-64 bg-sea-1 font-sans! sm:h-72 lg:h-96"
        />
        {/* eslint-disable-next-line @next/next/no-img-element -- a tiny SVG */}
        <img
          src="/icons/pin-public.svg"
          alt=""
          className="pointer-events-none absolute bottom-1/2 left-1/2 z-[1000] h-11 w-9 -translate-x-1/2"
        />
      </div>
      <input type="hidden" name="lat" value={place?.lat.toFixed(6) ?? ""} />
      <input type="hidden" name="lng" value={place?.lng.toFixed(6) ?? ""} />
      <Button
        variant="secondary"
        size="sm"
        className="mt-3"
        disabled={locating}
        onClick={locate}
      >
        <LocateFixed aria-hidden />
        {t(locating ? "locating" : "locate")}
      </Button>
    </div>
  );
}
