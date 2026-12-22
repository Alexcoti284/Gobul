import { createRequire } from "node:module";

import type { CV } from "@/lib/measure/detect";

type Loading = CV & { onRuntimeInitialized: () => void };

// OpenCV has a `then` of its own, so a promise that gave it would never end. It
// cannot be imported, because Vitest imports with promises, and it is returned
// inside an object.
export async function loadOpenCV() {
  const cv: Loading = createRequire(import.meta.url)("@techstark/opencv-js");
  if (!cv.Mat) {
    await new Promise<void>((resolve) => {
      cv.onRuntimeInitialized = resolve;
    });
  }
  return { cv: cv as CV };
}
