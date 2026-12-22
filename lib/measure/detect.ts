import type * as OpenCV from "@techstark/opencv-js";

import { isPartOfMore, refineCorners, type Photo } from "./corners";
import { distance, viewOf, type Point, type Quad } from "./geometry";
import { referenceSizes, type Reference } from "./reference";

type Mat = OpenCV.Mat;
// The package's types do not include the ArUco module.
export type CV = typeof OpenCV & {
  DICT_4X4_50: number;
  getPredefinedDictionary(id: number): object;
  aruco_DetectorParameters: new () => object;
  aruco_RefineParameters: new (
    minDistance: number,
    errorRate: number,
    checkOrder: boolean,
  ) => object;
  aruco_ArucoDetector: new (
    dictionary: object,
    parameters: object,
    refine: object,
  ) => {
    detectMarkers(image: Mat, corners: OpenCV.MatVector, ids: Mat): void;
    delete(): void;
  };
};

// Clockwise on the photo, as `refineCorners` needs.
function toQuad(values: ArrayLike<number>, scale = 1) {
  const quad = [0, 1, 2, 3].map((i) => ({
    x: values[2 * i] * scale,
    y: values[2 * i + 1] * scale,
  })) as Quad;
  const [a, b, c] = quad;
  const turn = (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x);
  return turn > 0 ? quad : (quad.reverse() as Quad);
}

function findMarker(cv: CV, rgba: Mat, photo: Photo): Reference | null {
  const gray = new cv.Mat();
  cv.cvtColor(rgba, gray, cv.COLOR_RGBA2GRAY);
  const detector = new cv.aruco_ArucoDetector(
    cv.getPredefinedDictionary(cv.DICT_4X4_50),
    new cv.aruco_DetectorParameters(),
    new cv.aruco_RefineParameters(10, 3, true),
  );
  const found = new cv.MatVector();
  const ids = new cv.Mat();
  detector.detectMarkers(gray, found, ids);

  let best: Quad | null = null;
  for (let i = 0; i < ids.rows; i++) {
    // The app only prints number 0.
    if (ids.data32S[i] !== 0) continue;
    const quad = toQuad(found.get(i).data32F);
    if (!best || distance(quad[0], quad[2]) > distance(best[0], best[2])) {
      best = quad;
    }
  }
  for (const item of [gray, detector, found, ids]) item.delete();
  // Lenses blur light, not the values of the screen, and that makes ink on
  // paper look smaller. The edges of a card are something else: its thickness
  // casts a thin shadow, which would count as card.
  const refined = best && refineCorners(photo, best, 2.2);
  return refined && { kind: "marker", corners: refined.corners };
}

const proportion = referenceSizes.card.width / referenceSizes.card.height;

type Corner = { at: Point; along: Point; across: Point; u: number; v: number };

// The corner of a card that two consecutive edges could be: they meet at about
// a right angle, or would if it were not rounded. Null if it is not one.
function cornerOf([a, b]: Point[], [c, d]: Point[]): Corner | null {
  const [s, t] = [distance(a, b), distance(c, d)];
  const along = { x: (a.x - b.x) / s, y: (a.y - b.y) / s };
  const across = { x: (d.x - c.x) / t, y: (d.y - c.y) / t };
  if (Math.abs(along.x * across.x + along.y * across.y) > 0.3) return null;
  const turn = along.x * across.y - along.y * across.x;
  const k = ((c.x - b.x) * across.y - (c.y - b.y) * across.x) / turn;
  const at = { x: b.x + k * along.x, y: b.y + k * along.y };
  if (distance(at, b) > 4 + 0.12 * s) return null;
  if (distance(at, c) > 4 + 0.12 * t) return null;
  return { at, along, across, u: distance(at, a), v: distance(at, d) };
}

// All the corners in the outlines of the regions that stand out in lightness
// or in colour, at several levels.
function cornersIn(cv: CV, small: Mat, minEdge: number) {
  const lab = new cv.Mat();
  cv.cvtColor(small, lab, cv.COLOR_RGBA2RGB);
  cv.cvtColor(lab, lab, cv.COLOR_RGB2Lab);
  cv.medianBlur(lab, lab, 5);
  const channels = new cv.MatVector();
  cv.split(lab, channels);
  const kernel = cv.Mat.ones(5, 5, cv.CV_8U);
  const mask = new cv.Mat();
  const tree = new cv.Mat();
  const shape = new cv.Mat();
  const corners: Corner[] = [];

  for (let channel = 0; channel < 3; channel++) {
    const values = channels.get(channel);
    const sorted = Uint8Array.from(values.data).sort();
    const low = sorted[Math.floor(sorted.length * 0.02)];
    const high = sorted[Math.floor(sorted.length * 0.98)];
    for (let level = 1; level <= 9; level++) {
      const limit = low + ((high - low) * level) / 10;
      cv.threshold(values, mask, limit, 255, cv.THRESH_BINARY);
      cv.morphologyEx(mask, mask, cv.MORPH_OPEN, kernel);
      cv.morphologyEx(mask, mask, cv.MORPH_CLOSE, kernel);
      const outlines = new cv.MatVector();
      const { RETR_LIST, CHAIN_APPROX_SIMPLE } = cv;
      cv.findContours(mask, outlines, tree, RETR_LIST, CHAIN_APPROX_SIMPLE);
      for (let i = 0; i < outlines.size(); i++) {
        const outline = outlines.get(i);
        cv.approxPolyDP(outline, shape, 2.5, true);
        outline.delete();
        const points = Array.from({ length: shape.rows }, (_, k) => ({
          x: shape.data32S[2 * k],
          y: shape.data32S[2 * k + 1],
        }));
        const edges = points.map((p, k) => [
          p,
          points[(k + 1) % points.length],
        ]);
        const isLong = edges.map(([p, q]) => distance(p, q) > minEdge);
        for (const [k, edge] of edges.entries()) {
          if (!isLong[k]) continue;
          // A rounded corner may leave a short edge in between.
          const next = [k + 1, k + 2]
            .map((n) => n % edges.length)
            .find((n) => isLong[n]);
          const corner = next !== undefined && cornerOf(edge, edges[next]);
          if (corner) corners.push(corner);
        }
      }
      outlines.delete();
    }
    values.delete();
  }
  for (const item of [lab, channels, kernel, mask, tree, shape]) item.delete();
  return corners;
}

// The cards that could have each corner. Its size comes from an edge that is a
// whole side, or from another corner that faces it.
function cardsFrom(corners: Corner[], minSide: number) {
  const cards: Quad[] = [];
  for (const { at, along, across, u, v } of corners) {
    const add = (w: number, h: number) => {
      if (Math.min(w, h) < minSide || u > 1.1 * w || v > 1.1 * h) return;
      const p = { x: at.x + along.x * w, y: at.y + along.y * w };
      const q = { x: at.x + across.x * h, y: at.y + across.y * h };
      cards.push([at, p, { x: p.x + q.x - at.x, y: p.y + q.y - at.y }, q]);
    };
    add(u, u / proportion);
    add(u, u * proportion);
    add(v * proportion, v);
    add(v / proportion, v);
    for (const other of corners) {
      const [x, y] = [other.at.x - at.x, other.at.y - at.y];
      const w = x * along.x + y * along.y;
      if (w < minSide || w < 0.9 * other.v) continue;
      if (Math.abs(x * along.y - y * along.x) > 2 + 0.02 * w) continue;
      if (other.across.x * along.x + other.across.y * along.y > -0.97) continue;
      if (other.along.x * across.x + other.along.y * across.y < 0.95) continue;
      add(w, w / proportion);
      add(w, w * proportion);
    }
  }
  return cards;
}

// Cards come in every colour and with anything printed on them, so only their
// shape is searched: a small copy of the photo suggests where one could be and
// each of those is checked on the photo itself.
function findCard(cv: CV, rgba: Mat, photo: Photo): Reference | null {
  const longest = Math.max(photo.width, photo.height);
  const scale = Math.min(1, 800 / longest);
  const minSide = 0.03 * longest * scale;
  const small = new cv.Mat();
  cv.resize(rgba, small, new cv.Size(0, 0), scale, scale, cv.INTER_AREA);
  const cards = cardsFrom(cornersIn(cv, small, minSide / 2), minSide);
  const [right, bottom] = [small.cols - 2, small.rows - 2];
  small.delete();

  const tried = new Set<string>();
  let best: (Reference & { area: number; total: number }) | null = null;
  for (const card of cards) {
    const key = card
      .map(({ x, y }) => `${x >> 2},${y >> 2}`)
      .sort()
      .join(" ");
    if (tried.has(key)) continue;
    tried.add(key);
    if (!card.every(({ x, y }) => x > 2 && y > 2 && x < right && y < bottom)) {
      continue;
    }

    // Twice: what looks like a card by chance does not stay in place.
    const values = card.flatMap(({ x, y }) => [x, y]);
    const first = refineCorners(photo, toQuad(values, 1 / scale));
    const refined = first && refineCorners(photo, first.corners);
    if (!refined || refined.support < 0.5 || refined.total < 0.65) continue;

    // Any four corners fit some perspective: this one has to be possible. The
    // fewer pixels it has, the less exact its proportions are.
    const { corners, total } = refined;
    const [a, b, c, d] = corners;
    const sides = [distance(a, b), distance(b, c)];
    const slack = 0.02 + 2 / Math.min(...sides);
    const view = viewOf(corners, photo);
    const isWide = view.ratio > 1;
    const ratio = (isWide ? view.ratio : 1 / view.ratio) / proportion;
    if (Math.abs(ratio - 1) > slack || Math.abs(view.skew) > slack) continue;
    if (isPartOfMore(photo, corners)) continue;

    // A drawing on the card may have its proportions too: the largest wins.
    // Between two of about the same size, the clearest.
    const area = sides[0] * sides[1];
    if (best && area < best.area * (total > best.total ? 0.75 : 1.33)) continue;
    best = {
      kind: "card",
      corners: isWide ? corners : [b, c, d, a],
      area,
      total,
    };
  }
  return best && { kind: best.kind, corners: best.corners };
}

export function toMat(cv: CV, photo: Photo) {
  const mat = new cv.Mat(photo.height, photo.width, cv.CV_8UC4);
  mat.data.set(photo.data);
  return mat;
}

export function findReference(cv: CV, photo: Photo): Reference | null {
  const rgba = toMat(cv, photo);
  try {
    return findMarker(cv, rgba, photo) ?? findCard(cv, rgba, photo);
  } finally {
    rgba.delete();
  }
}
