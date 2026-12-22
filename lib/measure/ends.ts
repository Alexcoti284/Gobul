// The two ends of the fish, proposed from the answer of U²-Netp, a small model
// that tells the main object of a photo from its background.
import * as ort from "onnxruntime-web/wasm";

import type { Photo } from "./corners";
import { toMat, type CV } from "./detect";
import { distance, type Point, type Size } from "./geometry";
import type { Reference } from "./reference";

// The model reads photos of this size, whatever their shape.
const inputSide = 320;

// What the model reads. The reference is painted over with what surrounds it:
// it stands out as much as the fish does.
function toInput(cv: CV, photo: Photo, { kind, corners }: Reference) {
  const small = toMat(cv, photo);
  const size = new cv.Size(inputSide, inputSide);
  cv.resize(small, small, size, 0, 0, cv.INTER_AREA);
  cv.cvtColor(small, small, cv.COLOR_RGBA2RGB);

  // A printed marker has white paper around it.
  const grow = kind === "marker" ? 1.24 : 1.04;
  const x = corners.reduce((sum, p) => sum + p.x, 0) / 4;
  const y = corners.reduce((sum, p) => sum + p.y, 0) / 4;
  const points = corners.flatMap((p) => [
    Math.round(((x + (p.x - x) * grow) * inputSide) / photo.width),
    Math.round(((y + (p.y - y) * grow) * inputSide) / photo.height),
  ]);
  const shape = cv.matFromArray(4, 1, cv.CV_32SC2, points);
  const cover = cv.Mat.zeros(inputSide, inputSide, cv.CV_8U);
  cv.fillConvexPoly(cover, shape, new cv.Scalar(255));
  const clean = new cv.Mat();
  cv.inpaint(small, cover, clean, 4, cv.INPAINT_TELEA);

  const { data } = clean;
  const max = data.reduce((a, b) => Math.max(a, b), 1);
  const [mean, deviation] = [
    [0.485, 0.456, 0.406],
    [0.229, 0.224, 0.225],
  ];
  const total = inputSide * inputSide;
  const input = new Float32Array(3 * total);
  for (let i = 0; i < total; i++) {
    for (let c = 0; c < 3; c++) {
      input[c * total + i] = (data[3 * i + c] / max - mean[c]) / deviation[c];
    }
  }
  for (const item of [small, shape, cover, clean]) item.delete();
  return input;
}

// The two farthest points of the largest shape in the answer of the model.
// Null if there is none.
function toEnds(
  cv: CV,
  answer: Float32Array,
  photo: Size,
): [Point, Point] | null {
  const scale = 480 / Math.max(photo.width, photo.height);
  const width = Math.round(photo.width * scale);
  const height = Math.round(photo.height * scale);
  const low = answer.reduce((a, b) => Math.min(a, b), Infinity);
  const high = answer.reduce((a, b) => Math.max(a, b), -Infinity);

  const map = new cv.Mat(inputSide, inputSide, cv.CV_32F);
  map.data32F.set(answer.map((v) => (v - low) / (high - low)));
  cv.resize(map, map, new cv.Size(width, height), 0, 0, cv.INTER_CUBIC);
  const mask = new cv.Mat();
  cv.threshold(map, mask, 2 / 3, 255, cv.THRESH_BINARY);
  mask.convertTo(mask, cv.CV_8U);
  const kernel = cv.Mat.ones(3, 3, cv.CV_8U);
  cv.morphologyEx(mask, mask, cv.MORPH_OPEN, kernel);

  const outlines = new cv.MatVector();
  const tree = new cv.Mat();
  const { RETR_EXTERNAL, CHAIN_APPROX_NONE } = cv;
  cv.findContours(mask, outlines, tree, RETR_EXTERNAL, CHAIN_APPROX_NONE);
  let fish: Point[] = [];
  let largest = 0;
  for (let i = 0; i < outlines.size(); i++) {
    const outline = outlines.get(i);
    const area = cv.contourArea(outline);
    if (area > largest) {
      largest = area;
      const hull = new cv.Mat();
      cv.convexHull(outline, hull);
      fish = Array.from({ length: hull.rows }, (_, k) => ({
        x: hull.data32S[2 * k],
        y: hull.data32S[2 * k + 1],
      }));
      hull.delete();
    }
    outline.delete();
  }
  for (const item of [map, mask, kernel, outlines, tree]) item.delete();

  let ends: [Point, Point] | null = null;
  for (const a of fish) {
    for (const b of fish) {
      if (!ends || distance(a, b) > distance(...ends)) ends = [a, b];
    }
  }
  if (!ends || distance(...ends) < 40) return null;
  const toPhoto = ({ x, y }: Point) => ({
    x: (x + 0.5) / scale,
    y: (y + 0.5) / scale,
  });
  return [toPhoto(ends[0]), toPhoto(ends[1])];
}

export async function findEnds(
  cv: CV,
  model: ort.InferenceSession,
  photo: Photo,
  reference: Reference,
) {
  const shape = [1, 3, inputSide, inputSide];
  const input = new ort.Tensor(toInput(cv, photo, reference), shape);
  const [name] = model.outputNames;
  const output = await model.run({ [model.inputNames[0]]: input }, [name]);
  return toEnds(cv, output[name].data as Float32Array, photo);
}
