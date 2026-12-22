import L from "leaflet";
import "leaflet/dist/leaflet.css";

import { mapTiles } from "@/config/site";

// The Catalan coast, until there is something better to look at.
export const DEFAULT_VIEW = {
  center: [41.35, 2.1] as [number, number],
  zoom: 8,
};

type MapTexts = { zoomIn: string; zoomOut: string; attribution: string };

export function createMap(element: HTMLElement, texts: MapTexts) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const map = L.map(element, {
    zoomControl: false,
    attributionControl: false,
    fadeAnimation: !still,
    zoomAnimation: !still,
    inertia: !still,
  });
  L.control
    .zoom({ zoomInTitle: texts.zoomIn, zoomOutTitle: texts.zoomOut })
    .addTo(map);
  L.control.attribution({ prefix: false }).addTo(map);
  L.tileLayer(mapTiles.url, {
    maxZoom: mapTiles.maxZoom,
    attribution: `<a href="${mapTiles.credit}">${texts.attribution}</a>`,
  }).addTo(map);
  return map;
}
