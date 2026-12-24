// Over the water: the boat of Gobul, the coast and, at night, all their lights.
// They answer to the mouse or the finger, as the lantern of the boat does.
import * as THREE from "three";

import type { GestureName } from "@/lib/characters/gestures";
import { keys, wave } from "@/lib/characters/rig";

import {
  adopt,
  crowd,
  meshOf,
  performer,
  place,
  type Models,
  type Performer,
  type Stage,
} from "./actors";
import { EYE } from "./layout";
import { beam, halos, randomFrom, thread } from "./meshes";
import { swellAt } from "./shaders";

export const surfaceGroups = ["boat", "cape", "coast", "gulls"] as const;

/** Now and then, something pulls at the line. */
const biteAt = (t: number) =>
  keys(t % 11, [
    [6.4, 0],
    [6.55, 1],
    [6.75, 0.2],
    [6.95, 1],
    [7.6, 1],
    [8, 0],
  ]);

const WARM = "#ffd98f";
/** Which light of the sea is each one. */
const [LANTERN, BEACON, BOATS, HOMES, MOON] = [0, 1, 2, 4, 6];

export function createSurface({
  space,
  shared,
  materials,
  groups,
}: Stage<(typeof surfaceGroups)[number]>) {
  const { finger, touch } = space;
  const line = thread(10);
  const rays = beam();
  const glows = halos(4);
  line.mesh.visible = rays.mesh.visible = glows.mesh.visible = false;
  const lights: THREE.Vector4[] = shared.uLights.value;
  const shines: THREE.Color[] = shared.uShine.value;
  shines.forEach((color, i) =>
    color.setStyle(i === MOON ? "#cfe4ee" : WARM, THREE.LinearSRGBColorSpace),
  );

  /** A light with its halo, and its reflection in the sea. */
  function shine(i: number, at: THREE.Vector3, power: number, size = 0.6) {
    if (i < glows.mesh.count) glows.shine(i, at, size, WARM, power * 0.55);
    lights[i].set(at.x, at.y, at.z, power);
  }

  const rodTip = new THREE.Vector3();
  const lantern = new THREE.Vector3(); // its flame
  const steps: Partial<
    Record<keyof typeof groups, (t: number, lapse: number) => void>
  > = {};
  let gobul: Performer | undefined;
  const swing = { at: 0, speed: 0 };

  function addBoat(
    vessel: THREE.Object3D,
    catfish: THREE.Object3D,
    rod: THREE.Object3D,
  ) {
    for (const model of [vessel, catfish, rod]) adopt(model, materials);
    vessel.add(
      place(catfish, [-0.3, 0.22, -0.4], [0, -0.22, 0]),
      place(rod, [0.92, 0.36, 0.3]),
    );
    catfish.traverse((node) => {
      if (node.name.startsWith("floatHeart")) node.visible = false;
    });
    gobul = performer("gobul", catfish);
    const body = catfish.getObjectByName("body")!;
    const tip = place(new THREE.Object3D(), [0, 2.7, 0]);
    rod.add(tip);
    const float = vessel.getObjectByName("float")!;
    const lamp = vessel.getObjectByName("lantern")!;
    const flame = lamp.getObjectByName("glass")!;
    const { boat } = groups;
    boat.add(vessel, float);
    line.mesh.visible = true;
    const [spot, look] = [new THREE.Vector3(), new THREE.Vector2()];

    steps.boat = (t, lapse) => {
      const bite = biteAt(t);
      const { x, z } = boat.position;
      vessel.position.y = swellAt(x, z, t) * 0.9 - 0.02;
      vessel.rotation.set(
        wave(t, 5.2) * 0.014,
        0,
        wave(t, 4.3) * 0.022 - bite * 0.012,
      );
      rod.rotation.set(0.16, 0, -0.62 - bite * 0.13 + wave(t, 4.3) * 0.01);

      // The lantern hangs, and whoever passes by can push it.
      swing.speed +=
        (finger.speed.x * touch(lantern, 1) * 2.4 -
          swing.at * 24 -
          swing.speed * 1.1) *
        lapse;
      swing.at = THREE.MathUtils.clamp(
        swing.at + swing.speed * lapse,
        -1.1,
        1.1,
      );
      lamp.rotation.z = swing.at + wave(t, 2.9) * 0.05;

      gobul!.update(t);
      // The side of the boat leaves him no room to get wider to the front.
      body.scale.z = 1;
      if (finger.here && gobul!.isResting) {
        // He follows it with his eyes.
        space.onGlass(spot.set(x - 0.3, 1.4, z), look);
        look.sub(finger.at).multiplyScalar(-0.45 * finger.here);
        gobul!.rig.look(
          THREE.MathUtils.clamp(look.x, -1, 1),
          THREE.MathUtils.clamp(look.y, -1, 1),
        );
      }

      boat.updateMatrixWorld(true);
      flame.getWorldPosition(lantern);
      lantern.y += 0.1;
      tip.getWorldPosition(rodTip);
      float.position.copy(
        boat.worldToLocal(
          spot.set(
            rodTip.x,
            swellAt(rodTip.x, rodTip.z, t) - bite * 0.15 - 0.01,
            rodTip.z,
          ),
        ),
      );
      float.rotation.set(0, 0, wave(t, 2.3) * 0.1);
      const end = float.getWorldPosition(new THREE.Vector3());
      end.y += 0.24 * boat.scale.x;
      line.follow(
        (i) => {
          const point = rodTip.clone().lerp(end, i / 9);
          point.x -= Math.sin((i / 9) * Math.PI) * 0.05 * (1 - bite);
          return point;
        },
        { scale: boat.scale.x },
      );
    };
  }

  function addCoast(coast: THREE.Object3D) {
    adopt(coast, materials);
    const cape = coast.getObjectByName("cape")!;
    const beacon = cape.getObjectByName("beacon")!;
    groups.cape.add(cape);
    const clouds = coast.getObjectByName("clouds")!;

    // Two boats that cross the bay without hurry.
    const first = coast.getObjectByName("sailboat")!;
    const boats = [first, first.clone()];
    const lamps = boats.map((boat) => boat.getObjectByName("glassLamp")!);
    groups.coast.add(coast, boats[1]);

    // Each window is two triangles, and somebody turns it on and off.
    const panes = meshOf(coast, "windows");
    panes.material = materials.window;
    const corners = panes.geometry.getAttribute("position");
    const state = new THREE.Float32BufferAttribute(
      Array.from({ length: corners.count }, () => [0, 1, 0, 1]).flat(),
      4,
    );
    panes.geometry.setAttribute("aSwim", state);
    const homes = Array.from({ length: corners.count / 6 }, (_, i) => ({
      at: new THREE.Vector3().fromBufferAttribute(corners, i * 6),
      lit: 0,
      awake: 0, // until when, after somebody passes by
    }));
    const random = randomFrom(5);

    const at = new THREE.Vector3();
    steps.coast = (t, lapse) => {
      clouds.position.x = wave(t, 240) * 2.4;
      boats.forEach((boat, i) => {
        const z = -16.5 - i * 4;
        const x = ((i * 23 + 34.5 - t * 0.1 + 4e3) % 40) - 20;
        place(
          boat,
          [x, swellAt(x, z, t) * 1.4 - 0.02, z],
          [0, 0.2 - i * 0.4, wave(t, 4.7, i * 0.3) * 0.05],
          1.25,
        );
        boat.updateMatrixWorld(true);
        lamps[i].getWorldPosition(at);
        shine(BOATS + i, at, 0.55 + touch(at, 1) * 0.6, 0.62);
      });
      if (!space.isNight) return;

      // Two lights are enough for the reflection of a whole village.
      const sums = [0, 0];
      const quick = lapse ? Math.min(1, lapse * 6) : 1;
      homes.forEach((home, i) => {
        if (touch(home.at, 0.8) > 0.1) home.awake = t + 3 + random() * 6;
        const isUp = Math.sin(t / (16 + (i % 7) * 5) + i * 2.4) > -0.1;
        home.lit += ((t < home.awake ? 1 : isUp ? 0.8 : 0) - home.lit) * quick;
        for (let k = i * 6; k < i * 6 + 6; k++) state.setZ(k, home.lit);
        sums[home.at.x < -1 ? 0 : 1] += home.lit;
      });
      state.needsUpdate = true;
      sums.forEach((sum, i) =>
        lights[HOMES + i].set(
          i ? 3.4 : -5.2,
          1,
          -22,
          Math.min(1, (sum / homes.length) * 1.4),
        ),
      );
    };

    // ---- The lighthouse ----
    const lamp = new THREE.Vector3();
    const way = new THREE.Vector3(-0.8, 0.02, 0.6).normalize();
    const goal = new THREE.Vector3();
    let turn = 2.5;
    let power = 0;
    rays.mesh.visible = true;
    steps.cape = (t, lapse) => {
      beacon.getWorldPosition(lamp);
      const isCalled = finger.here > 0.2 && finger.at.y > 0.15;
      if (isCalled) {
        // It points to the finger, a bit in front of the cape.
        const far = (EYE - lamp.z - 3) / EYE;
        goal
          .set(
            space.eye.x + (finger.at.x - space.eye.x) * far,
            space.eye.y + (finger.at.y - space.eye.y) * far,
            lamp.z + 3,
          )
          .sub(lamp)
          .normalize();
        turn = Math.atan2(way.z, way.x);
      } else {
        turn += lapse * 0.55;
        goal.set(Math.cos(turn), 0.02, Math.sin(turn));
      }
      way.lerp(goal, Math.min(1, lapse * (isCalled ? 5 : 3))).normalize();
      power += ((space.isNight ? 1 : 0) - power) * Math.min(1, lapse * 1.5);
      rays.power.value = power * 0.34;
      rays.point(lamp, way, space.eye);
      // It blinds for a moment when it looks this way.
      const flash = Math.max(
        0,
        goal.copy(space.eye).sub(lamp).normalize().dot(way),
      );
      shine(BEACON, lamp, 0.7 + flash ** 14 * 0.5, 0.8 + flash ** 14 * 2.2);
    };

    // ---- The gulls, only by day ----
    // Where each one starts its round. In the picture, none is behind the text.
    const rounds = [0, 1.35, 0.26, 4.05, 5.4];
    const birds = crowd(
      meshOf(coast, "gull").geometry,
      "gull",
      shared,
      rounds.length,
    );
    coast.getObjectByName("gull")!.visible = false;
    groups.gulls.add(birds.mesh);
    const [matrix, spin] = [new THREE.Matrix4(), new THREE.Quaternion()];
    const size = new THREE.Vector3();
    steps.gulls = (t) => {
      birds.mesh.visible = !space.isNight;
      if (space.isNight) return;
      rounds.forEach((start, i) => {
        const a = t * (0.15 + i * 0.012) + start;
        const wide = 4.6 + i * 1.1;
        at.set(
          Math.cos(a) * wide - 1.4 + i * 0.7,
          3.7 + (i % 3) * 0.75 + Math.sin(a * 2 + i) * 0.3,
          -13 + Math.sin(a) * 3.6,
        );
        spin.setFromEuler(
          new THREE.Euler(
            0.32,
            Math.atan2(Math.cos(a) * 3.6, Math.sin(a) * wide),
            0,
            "YXZ",
          ),
        );
        matrix.compose(at, spin, size.setScalar(0.42 + (i % 2) * 0.1));
        birds.mesh.setMatrixAt(i, matrix);
        // They beat their wings a few times, and glide.
        const effort = THREE.MathUtils.smoothstep(
          Math.sin(t * 0.7 + i * 2),
          -0.2,
          0.4,
        );
        birds.swim.setXYZW(
          i,
          t * 9 + i * 2,
          0.12 + effort * 0.7,
          0,
          space.isClear(at, 36),
        );
      });
      birds.mesh.instanceMatrix.needsUpdate = birds.swim.needsUpdate = true;
    };
  }

  return {
    meshes: [line.mesh, rays.mesh, glows.mesh],
    line,
    rays,
    rodTip,
    lantern,

    add({ boat, gobul: catfish, "fishing-rod": rod, coast }: Models) {
      if (boat && catfish && rod) addBoat(boat, catfish, rod);
      if (coast) addCoast(coast);
    },

    update(t: number, lapse: number) {
      for (const light of lights) light.w = 0;
      for (const name of surfaceGroups)
        if (groups[name].visible) steps[name]?.(t, lapse);
      glows.mesh.visible = space.isNight;
      if (!space.isNight) return;
      if (groups.boat.visible)
        shine(LANTERN, lantern, 1 + touch(lantern, 1.4) * 0.35, 0.95);
      const { moon } = space.page;
      if (moon)
        lights[MOON].set(space.x(moon.x) * 9, space.y(moon.y) * 9, -85, 0.7);
    },

    greet(gesture: GestureName, times?: number) {
      gobul?.play(gesture, times);
    },
    /** As when somebody jumps in the boat. */
    shake() {
      swing.speed += 4;
    },
  };
}
