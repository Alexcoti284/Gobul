// The characters with what they carry, ready to move.
import * as THREE from "three";

import type { Who } from "@/data/characters";
import { heart } from "./face";
import { cranc } from "./characters/cranc";
import { gavina } from "./characters/gavina";
import { gobul, type Skin } from "./characters/gobul";
import { pop } from "./characters/pop";
import { part, shadeCorners } from "./kit";
import { rodModel, troutModel } from "./models";
import { chest, float, letter, line, oar, zed } from "./props";

const hidden = <T extends THREE.Object3D>(object: T) => {
  object.visible = false;
  return object;
};

/** Hearts and zeds start next to the head, at a point of each character. */
const thoughts = (x: number, y: number) => [
  ...[1, 2, 3].map((i) =>
    hidden(part(`floatHeart${i}`, [x - 0.3 + i * 0.22, y, 0.5], [heart(0.15)])),
  ),
  ...[1, 2, 3].map((i) => hidden(part(`zed${i}`, [x, y, 0.4], [zed()]))),
];

const add = (rig: THREE.Object3D, to: string, ...objects: THREE.Object3D[]) =>
  rig.getObjectByName(to)!.add(...objects);

export const cast = {
  async gobul(skin?: Skin) {
    const rig = gobul(skin);
    const rod = (await rodModel()).scale(1.15, 1.95, 1.15).turn(0, 200);
    const pole = hidden(
      part(
        "rod",
        [1.06, 0.3, 0.72],
        [rod],
        [
          part("rodTip", [0, 1.94, 0.02], []),
          part("rodGrip", [0, 0.22, 0], []),
        ],
      ),
    );
    pole.rotation.set(0.12, 0, -0.62);
    add(rig, "body", pole);
    rig.add(
      hidden(part("line", [0, 0, 0], [line()])),
      hidden(part("float", [2.0, 0.08, 0.9], float())),
      ...thoughts(0.75, 1.75),
    );
    return rig;
  },

  async gavina() {
    const rig = gavina();
    const mail = hidden(part("letter", [0.98, -0.12, 0.12], letter()));
    mail.rotation.set(0, 0, -0.9);
    add(rig, "armR", mail);
    const fish = (await troutModel()).scale(0.55).turn(0, 0, -14);
    add(rig, "beak", hidden(part("prize", [0.02, -0.1, 0.42], [fish])));
    rig.add(...thoughts(0.6, 2.05));
    return rig;
  },

  async pop() {
    const rig = pop();
    // Each oar turns where the arm holds it.
    for (const name of ["oarL", "oarR"])
      add(
        rig,
        "body",
        hidden(
          part(
            name,
            [0, 0, 0],
            oar().map((shape) => shape.move(0, -0.9, 0).scale(0.72)),
          ),
        ),
      );
    rig.add(...thoughts(0.62, 1.85));
    return rig;
  },

  async cranc() {
    const rig = cranc();
    rig.add(...thoughts(0.55, 1.5));
    return rig;
  },

  async chest() {
    return chest();
  },
};

export const character = async (who: Who, skin?: Skin) =>
  shadeBody(who === "gobul" ? await cast.gobul(skin) : await cast[who]());

/** Shades a character once, at rest and with only what always shows. Eyes and
 *  mouths are always clean. */
export function shadeBody(rig: THREE.Object3D) {
  const faces: THREE.Object3D[] = [];
  rig.traverse((node) => {
    if (/^(eye|mouth|pearls|glow)/.test(node.name) && node.visible)
      faces.push(node);
  });
  for (const face of faces) face.visible = false;
  shadeCorners(rig);
  for (const face of faces) face.visible = true;
  return rig;
}
