// Measures photos away from the page, so that it does not freeze. Bundled into
// public/measure/worker.js by scripts/build-measure.ts, which also gives the
// addresses of the big files. They are only downloaded when a photo is measured.
import * as ort from "onnxruntime-web/wasm";

import type { Photo } from "./corners";
import { findReference, type CV } from "./detect";
import { findEnds } from "./ends";
import type { Point } from "./geometry";
import type { Reference } from "./reference";

declare const OPENCV_URL: string;
declare const RUNTIME_URL: string;
declare const MODEL_URL: string;
declare const cv: CV & { onRuntimeInitialized: () => void };
declare function importScripts(url: string): void;

export type Question = Photo & { id: number };
// First the reference and then, if there is one, the ends of the fish.
export type Answer = { id: number } & (
  | { reference: Reference | null }
  | { ends: [Point, Point] | null }
  | { failed: true }
);

const answer = (value: Answer) => self.postMessage(value);

// OpenCV has a `then` of its own, so it must never be what a promise gives.
const ready = new Promise<void>((resolve) => {
  importScripts(OPENCV_URL);
  cv.onRuntimeInitialized = resolve;
});

ort.env.wasm.numThreads = 1;
ort.env.wasm.wasmPaths = { wasm: RUNTIME_URL };
let session: Promise<ort.InferenceSession> | undefined;
const loadModel = () => (session ??= ort.InferenceSession.create(MODEL_URL));

self.onmessage = async ({ data }: MessageEvent<Question>) => {
  const { id, ...photo } = data;
  // The model comes down while the reference is searched. It is tried again
  // below if it fails.
  loadModel().catch(() => (session = undefined));
  try {
    await ready;
    const reference = findReference(cv, photo);
    answer({ id, reference });
    if (!reference) return;
    // Without the model there is no proposal, but measuring still works.
    const ends = await loadModel()
      .then((model) => findEnds(cv, model, photo, reference))
      .catch(() => null);
    answer({ id, ends });
  } catch {
    answer({ id, failed: true });
  }
};
