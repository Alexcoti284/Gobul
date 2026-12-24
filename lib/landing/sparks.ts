// What lights up when something moves by: the stars, and the plankton of the
// sea, which does it for real.
import * as THREE from "three";

import { EYE, stars } from "./layout";
import { randomFrom } from "./meshes";
import { sparkShader, type Uniforms } from "./shaders";
import type { Space } from "./space";

function sparks(count: number, color: string, shared: Uniforms) {
  const position = new THREE.Float32BufferAttribute(count * 3, 3);
  const spark = new THREE.Float32BufferAttribute(count * 2, 2);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", position);
  geometry.setAttribute("aSpark", spark);
  const tone = { value: new THREE.Color() };
  tone.value.setStyle(color, THREE.LinearSRGBColorSpace);
  const mesh = new THREE.Points(
    geometry,
    new THREE.ShaderMaterial({
      ...sparkShader,
      uniforms: { ...shared, uColor: tone },
      transparent: true,
      depthWrite: false,
    }),
  );
  mesh.frustumCulled = false;
  return { mesh, position, spark, tone };
}

const DROPS = 190;
/** The stars are behind the hills, but seen where the page draws its own. */
const SKY = 90;

export function createSparks(space: Space, shared: Uniforms) {
  const sky = sparks(stars.length, "#fff3d2", shared);
  const sea = sparks(DROPS, "#ffffff", shared);
  const [day, night] = ["#dff3f0", "#9dfbe2"].map((color) =>
    new THREE.Color().setStyle(color, THREE.LinearSRGBColorSpace),
  );

  const random = randomFrom(23);
  const drops = Array.from({ length: DROPS }, () => ({
    x: random() * 2 - 1,
    y: random(),
    z: -random() * 3.4,
    size: 0.035 + random() ** 2 * 0.05,
    phase: random() * 7,
    turn: NaN, // how many times it has gone round the screen
    heat: 0,
  }));
  const heats = stars.map(() => 0);
  const at = new THREE.Vector3();

  return {
    sky: sky.mesh,
    sea: sea.mesh,
    update(t: number, lapse: number, view: { top: number; height: number }) {
      const { finger, page, unit, isNight, eye } = space;
      const cool = Math.exp(-lapse / 0.9);

      sky.mesh.visible = isNight && view.top < page.water;
      if (sky.mesh.visible) {
        const scale = Math.max(page.width / 1600, page.water / 900);
        stars.forEach((star, i) => {
          at.set(((star.x - 800) * scale) / unit, space.y(star.y * scale), 0);
          heats[i] = Math.max(heats[i] * cool, space.touch(at, 1.5));
          const blink = Math.max(0, Math.sin(t * 0.9 + i * 2.1) - 0.8) * 3;
          const far = (EYE + SKY) / EYE;
          sky.position.setXYZ(
            i,
            eye.x + (at.x - eye.x) * far,
            eye.y + (at.y - eye.y) * far,
            -SKY,
          );
          sky.spark.setXY(
            i,
            ((star.size * 2 + 1.4 + heats[i] * 7) * scale * far) / unit,
            Math.min(1, heats[i] * 1.3 + blink),
          );
        });
        sky.position.needsUpdate = sky.spark.needsUpdate = true;
      }

      // The same few drops go round and round with the screen.
      const top = space.y(view.top);
      const high = view.height / unit + 1;
      sea.mesh.visible = top - high < 0;
      if (!sea.mesh.visible) return;
      sea.tone.value.copy(isNight ? night : day);
      drops.forEach((drop, i) => {
        const y = drop.y * high - t * 0.035;
        const turn = Math.floor((top + 0.5 - y) / high);
        if (turn !== drop.turn) [drop.turn, drop.heat] = [turn, 0];
        at.set(
          drop.x * space.half * 1.35 + Math.sin(t * 0.23 + drop.phase) * 0.16,
          y + turn * high,
          drop.z,
        );
        const close = space.touch(at, 1.25);
        drop.heat = Math.max(
          drop.heat * cool,
          Math.min(1, close * 1.7 * (0.12 + finger.heat)),
        );
        const isWet = at.y < -0.25 && at.y > space.floor + 0.1;
        const calm = 0.09 + 0.08 * Math.sin(t * 0.8 + drop.phase * 3);
        sea.position.setXYZ(i, at.x, at.y, at.z);
        sea.spark.setXY(
          i,
          drop.size * (1 + drop.heat * (isNight ? 1.5 : 0.5)),
          isWet
            ? (calm + drop.heat * (isNight ? 0.95 : 0.35)) *
                (0.2 + 0.8 * space.isClear(at))
            : 0,
        );
      });
      sea.position.needsUpdate = sea.spark.needsUpdate = true;
    },
  };
}
