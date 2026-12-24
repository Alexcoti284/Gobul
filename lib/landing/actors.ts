// What the parts of the scene share: the models once they have arrived, and
// those who act in it.
import * as THREE from "three";

import { whims, type Who } from "@/data/characters";
import { gestures, perform, type GestureName } from "@/lib/characters/gestures";
import { Rig } from "@/lib/characters/rig";

import { randomFrom, thread } from "./meshes";
import { facets, type Motion, type Uniforms } from "./shaders";
import type { Space } from "./space";

export type ModelName =
  | "boat"
  | "gobul"
  | "fishing-rod"
  | "coast"
  | "lure"
  | "worm"
  | "kingfish"
  | "shoal"
  | "board"
  | "reef"
  | "kelp"
  | "pop"
  | "chest"
  | "cranc";
export type Models = Partial<Record<ModelName, THREE.Object3D>>;

export const createMaterials = (shared: Uniforms) => ({
  still: facets("still", shared),
  mouth: facets("still", shared),
  glass: facets("glass", shared),
  window: facets("window", shared),
  worm: facets("worm", shared),
  kelp: facets("kelp", shared),
});

/** What each part of the scene gets to work with. */
export type Stage<Group extends string = string> = {
  space: Space;
  shared: Uniforms;
  materials: ReturnType<typeof createMaterials>;
  groups: Record<Group, THREE.Group>;
};

/** Gives a model our materials, and its real size if it came compressed. */
export function adopt(
  object: THREE.Object3D,
  materials: Stage["materials"],
  material: THREE.Material = materials.still,
) {
  object.updateMatrixWorld(true);
  object.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    const from = node.geometry.getAttribute("position");
    const point = new THREE.Vector3();
    const position = new Float32Array(from.count * 3);
    for (let i = 0; i < from.count; i++)
      point
        .fromBufferAttribute(from, i)
        .applyMatrix4(node.matrix)
        .toArray(position, i * 3);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
    geometry.setAttribute("color", node.geometry.getAttribute("color"));
    const [open] = node.geometry.morphAttributes.position ?? [];
    if (open) {
      const away = Float32Array.from({ length: open.count * 3 }, (_, i) =>
        open.getComponent(Math.floor(i / 3), i % 3),
      );
      geometry.morphTargetsRelative = node.geometry.morphTargetsRelative;
      geometry.morphAttributes.position = [
        new THREE.BufferAttribute(
          geometry.morphTargetsRelative
            ? away.map((n) => n * node.scale.x)
            : away,
          3,
        ),
      ];
    }
    node.geometry = geometry;
    node.position.set(0, 0, 0);
    node.scale.set(1, 1, 1);
    node.material = node.parent?.name.startsWith("glass")
      ? materials.glass
      : open && material === materials.still
        ? materials.mouth
        : material;
  });
  return object;
}

/** The mesh of a part, which is always one. */
export const meshOf = (object: THREE.Object3D, name: string) =>
  object
    .getObjectByName(name)!
    .getObjectByProperty("isMesh", true) as THREE.Mesh<THREE.BufferGeometry>;

export const place = (
  object: THREE.Object3D,
  [x, y, z]: number[],
  [rx, ry, rz]: number[] = [0, 0, 0],
  size = 1,
) => {
  object.position.set(x, y, z);
  object.rotation.set(rx, ry, rz);
  object.scale.setScalar(size);
  return object;
};

/** What joins a hook to the line, from the top of its box. */
export const leader = (length: number) => {
  const { mesh, follow } = thread(2);
  follow((i) => new THREE.Vector3(0, -i * length, 0));
  return mesh;
};

/** Many of the same, each one with its own way of moving. */
export function crowd(
  geometry: THREE.BufferGeometry,
  motion: Motion,
  shared: Uniforms,
  count: number,
  options?: THREE.MeshLambertMaterialParameters,
) {
  const own = geometry.clone();
  const swim = new THREE.InstancedBufferAttribute(
    new Float32Array(count * 4).fill(1),
    4,
  );
  own.setAttribute("aSwim", swim);
  const mesh = new THREE.InstancedMesh(
    own,
    facets(motion, shared, options),
    count,
  );
  mesh.frustumCulled = false;
  // Nobody is seen until they get a place.
  mesh.instanceMatrix.array.fill(0);
  return { mesh, swim };
}

export type Performer = ReturnType<typeof performer>;

/** Someone of the cast, already in their place: every pose starts from there.
 *  When nobody asks for anything they rest, and once in a while they do
 *  something of their own, as in components/character.tsx. */
export function performer(who: Who, object: THREE.Object3D) {
  const rig = new Rig(object);
  const rest = who === "chest" ? "ready" : "idle";
  const random = randomFrom(who.length * 7);
  let name: GestureName = rest;
  let [since, until] = [0, gestures[rest].seconds * 2];
  let now = 0;
  let last = -1;

  function next() {
    const own: readonly GestureName[] = whims[who];
    const isRested = name === rest && own.length > 0;
    if (isRested) {
      // Never the same twice in a row.
      const others = own.map((_, i) => i).filter((i) => i !== last);
      last = others[Math.floor(random() * others.length)] ?? 0;
    }
    [name, since] = [isRested ? own[last] : rest, until];
    const times = isRested ? 1 : 1 + Math.floor(random() * 2);
    until = since + gestures[name].seconds * times;
  }

  return {
    rig,
    play(gesture: GestureName, times = 1) {
      [name, since] = [gesture, now];
      until = now + gestures[gesture].seconds * times;
    },
    /** Stays in the last pose. */
    hold(gesture: GestureName) {
      [name, since, until] = [gesture, now, Infinity];
    },
    get isResting() {
      return name === rest;
    },
    update(t: number) {
      // After a long time without being seen, it starts again.
      if (t - now > 20) [name, since, until] = [rest, t, t + 5];
      now = t;
      while (t >= until) next();
      const { seconds, ...gesture } = gestures[name];
      const age = t - since;
      perform(
        rig,
        name,
        "loop" in gesture ? age % seconds : Math.min(age, seconds),
      );
    },
  };
}

type Stop = [at: number, value: number];

/** Goes through all the stops without slowing down at them. */
export function glide(t: number, stops: Stop[]) {
  const last = stops.length - 1;
  if (t <= stops[0][0]) return stops[0][1];
  if (t >= stops[last][0]) return stops[last][1];
  const i = stops.findIndex(([at]) => at > t);
  const [[from, a], [to, b]] = [stops[i - 1], stops[i]];
  const slope = (k: number) =>
    k <= 0 || k >= last
      ? 0
      : (stops[k + 1][1] - stops[k - 1][1]) /
        (stops[k + 1][0] - stops[k - 1][0]);
  const long = to - from;
  const u = (t - from) / long;
  const [u2, u3] = [u * u, u * u * u];
  return (
    a * (2 * u3 - 3 * u2 + 1) +
    b * (3 * u2 - 2 * u3) +
    slope(i - 1) * long * (u3 - 2 * u2 + u) +
    slope(i) * long * (u3 - u2)
  );
}
