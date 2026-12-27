const device =
  typeof window === "undefined"
    ? undefined
    : matchMedia("(prefers-reduced-motion: reduce)");

/** Whether to keep still: it can be asked for in the device or in the settings
 *  of the app. */
export const prefersStill = () =>
  !!device?.matches || document.documentElement.dataset.motion === "still";
