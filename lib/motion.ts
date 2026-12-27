/** Whether to keep still: it is asked for in the settings, of the device or of
 *  the app. */
export const prefersStill = () =>
  document.documentElement.dataset.motion === "still" ||
  matchMedia("(prefers-reduced-motion: reduce)").matches;
