// Where everything is: the page, who looks at it and what they touch. The scene
// works in units, with zero in the middle of the page at the level of the sea.
import * as THREE from "three";

import { EYE, LOW, type StageName } from "./layout";

type Box = { left: number; top: number; width: number };
/** Everything here is in CSS pixels from the top left corner of the page. */
export type Page = {
  width: number;
  height: number; // of the screen
  water: number; // where the sea starts
  ground: number; // and where it ends
  bottom: number; // end of the scene
  boxes: Partial<Record<StageName, Box>>;
  words: (Box & { bottom: number })[]; // nothing should cross them
  moon?: { x: number; y: number };
};

export type Space = ReturnType<typeof createSpace>;

export function createSpace() {
  const spot = new THREE.Vector2();
  const space = {
    page: {} as Page,
    unit: 160, // pixels of a unit
    half: 5, // of the width of the page
    floor: -40, // where the sand is
    isNight: false,
    eye: new THREE.Vector3(0, LOW, EYE),
    /** The mouse or a finger over the glass: where it is, how fast it goes, how
     *  much it has moved lately and whether it is there, from 0 to 1. */
    finger: {
      at: new THREE.Vector2(),
      speed: new THREE.Vector2(),
      heat: 0,
      here: 0,
    },

    x: (px: number) => (px - space.page.width / 2) / space.unit,
    y: (px: number) => (space.page.water - px) / space.unit,

    /** Where something is seen, on the glass. */
    onGlass(point: THREE.Vector3, target: THREE.Vector2) {
      const near = EYE / (EYE - point.z);
      const { x, y } = space.eye;
      return target.set(x + (point.x - x) * near, y + (point.y - y) * near);
    },

    /** How close the finger is to something, from 0 to 1. */
    touch(point: THREE.Vector3, reach: number) {
      const { at, here } = space.finger;
      if (!here) return 0;
      const away = space.onGlass(point, spot).distanceTo(at) / reach;
      return Math.max(0, 1 - away) * here;
    },

    /** From 0, behind some text, to 1. */
    isClear(point: THREE.Vector3, margin = 24) {
      space.onGlass(point, spot);
      const px = spot.x * space.unit + space.page.width / 2;
      const py = space.page.water - spot.y * space.unit;
      let clear = margin;
      for (const { left, top, width, bottom } of space.page.words)
        clear = Math.min(
          clear,
          Math.max(left - px, px - left - width, top - py, py - bottom),
        );
      return Math.max(0, clear / margin);
    },

    /** Moves the finger to a point of the page, in pixels, or away. */
    feel(to: { x: number; y: number } | undefined, lapse: number) {
      const { finger } = space;
      if (!lapse) return;
      finger.heat *= Math.exp(-lapse / 1.1);
      if (!to) {
        finger.here = Math.max(0, finger.here - lapse / 0.8);
        finger.speed.set(0, 0);
        return;
      }
      spot.set(space.x(to.x), space.y(to.y));
      if (finger.here)
        finger.speed.lerp(
          spot.clone().sub(finger.at).divideScalar(lapse),
          Math.min(1, lapse * 12),
        );
      finger.at.copy(spot);
      finger.here = Math.min(1, finger.here + lapse / 0.3);
      finger.heat = Math.max(
        finger.heat,
        Math.min(1, finger.speed.length() / 5) * finger.here,
      );
    },
  };
  return space;
}
