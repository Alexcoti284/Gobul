// The life in the open water: schools that go round and flee from the finger,
// jellyfish and bubbles.
import * as THREE from "three";

import { wave } from "@/lib/characters/rig";

import { crowd, meshOf, type Stage } from "./actors";
import { EYE } from "./layout";
import { randomFrom } from "./meshes";
import type { Motion } from "./shaders";

const kinds = {
  sardine: { size: 0.34, speed: 1.5, loose: 0.8 },
  salema: { size: 0.46, speed: 0.95, loose: 0.9 },
  mackerel: { size: 0.52, speed: 1.9, loose: 1 },
  sunfish: { size: 0.95, speed: 0.4, loose: 0 },
  ray: { size: 1.15, speed: 0.75, loose: 0 },
};
type Kind = keyof typeof kinds;

/** Who goes at each depth, from 0 to 1, and how many. */
const schools: [kind: Kind, depth: number, count: number][] = [
  ["sardine", 0.14, 16],
  ["salema", 0.24, 7],
  ["mackerel", 0.34, 9],
  ["sunfish", 0.44, 1],
  ["sardine", 0.55, 18],
  ["salema", 0.68, 8],
  ["mackerel", 0.8, 7],
  ["ray", 0.955, 1],
];

type Fish = {
  school: number;
  late: number; // seconds behind the first
  aside: THREE.Vector3;
  at: THREE.Vector3;
  speed: THREE.Vector3;
  yaw: number;
  bend: number;
  beat: number;
  size: number;
};

const TURN = Math.PI * 2;
const near = (value: number, most: number) =>
  THREE.MathUtils.clamp(value, -most, most);

export function createSwimmers({ space, shared, groups }: Stage<"swimmers">) {
  const random = randomFrom(11);
  const steps: ((t: number, lapse: number) => void)[] = [];
  const [matrix, spin] = [new THREE.Matrix4(), new THREE.Quaternion()];
  const euler = new THREE.Euler(0, 0, 0, "YXZ");
  const size = new THREE.Vector3();

  /** The way of a school: it goes round in front of the visitor, near on the
   *  way there and far on the way back. */
  function course(n: number, t: number, target: THREE.Vector3) {
    const [kind, depth] = schools[n];
    const { speed } = kinds[kind];
    const wide = space.half * 1.12 + 0.7;
    const deep = kind === "sunfish" ? 1.4 : 2.3;
    const pace = speed / Math.sqrt((wide * wide + deep * deep) / 2);
    const a = (n % 2 ? 1 : -1) * t * pace + n * 1.9;
    return target.set(
      Math.cos(a) * wide,
      kind === "ray"
        ? space.floor + 2 + Math.sin(a * 2) * 0.35 // over the crab
        : space.floor * depth + Math.sin(a * 2 + n) * 0.5,
      -4.8 + Math.sin(a) * deep,
    );
  }

  function addSchool(kind: Kind, geometry: THREE.BufferGeometry) {
    const { speed, loose, size: long } = kinds[kind];
    const all: Fish[] = schools.flatMap(([other, , count], school) =>
      other !== kind
        ? []
        : Array.from({ length: count }, (_, i) => ({
            school,
            late: ((i + random() * 0.8) / count) * count * 0.2 * loose,
            aside: new THREE.Vector3(
              0,
              random() - 0.5,
              random() - 0.5,
            ).multiplyScalar(loose * 1.7),
            at: new THREE.Vector3(),
            speed: new THREE.Vector3(),
            yaw: 0,
            bend: 0,
            beat: random() * TURN,
            size: long * (0.86 + random() * 0.28),
          })),
    );
    const motion: Motion = kind === "ray" ? "ray" : "fish";
    const { mesh, swim } = crowd(geometry, motion, shared, all.length);
    groups.swimmers.add(mesh);
    const [goal, ahead, push] = [0, 1, 2].map(() => new THREE.Vector3());
    const { finger, eye } = space;

    steps.push((t, lapse) => {
      all.forEach((fish, i) => {
        const { at, speed: v } = fish;
        const late = t - fish.late;
        course(fish.school, late, goal);
        course(fish.school, late + 0.1, ahead)
          .sub(goal)
          .multiplyScalar(10);
        goal.add(fish.aside);
        goal.y += wave(t, 5 + fish.size * 6, fish.late) * 0.08;
        // The ones out of sight only keep their place.
        const isFar = Math.abs(goal.y - eye.y) > 9;
        if (isFar || !lapse || at.distanceTo(goal) > 9) {
          at.copy(goal);
          v.copy(ahead);
          if (isFar) return;
        }
        ahead.addScaledVector(goal.sub(at), 1.5).clampLength(0, speed * 2.6);
        v.lerp(ahead, Math.min(1, lapse * 2.6));

        // Away from the finger, and a bit to the back.
        if (finger.here) {
          const far = (EYE - at.z) / EYE;
          push.set(
            at.x - eye.x - (finger.at.x - eye.x) * far,
            at.y - eye.y - (finger.at.y - eye.y) * far,
            0,
          );
          const away = push.length() / (1.9 + fish.size);
          if (away < 1) {
            const fear = (1 - away) ** 2 * (7 + finger.heat * 26) * finger.here;
            push.normalize().setZ(-0.45);
            v.addScaledVector(push, fear * lapse);
          }
        }
        at.addScaledVector(v, lapse);

        const pace = v.length();
        const yaw = Math.atan2(v.z, -v.x);
        const turned = near(
          THREE.MathUtils.euclideanModulo(yaw - fish.yaw + Math.PI, TURN) -
            Math.PI,
          lapse * 7 || TURN,
        );
        fish.yaw += turned;
        const turning = lapse ? turned / lapse : 0;
        fish.bend +=
          (near(turning * -0.16, 0.55) - fish.bend) * Math.min(1, lapse * 7);
        fish.beat +=
          lapse * (kind === "ray" ? 1.9 + pace : 3.4 + (pace / long) * 1.9);
        euler.set(
          kind === "ray" ? near(turning * 0.5, 0.6) : 0,
          fish.yaw,
          near(-v.y / (pace || 1), 0.6) * 0.75,
        );
        matrix.compose(at, spin.setFromEuler(euler), size.setScalar(fish.size));
        mesh.setMatrixAt(i, matrix);
        swim.setXYZW(
          i,
          fish.beat,
          kind === "sunfish" ? 0.4 : 0.62 + Math.min(0.9, (pace / speed) * 0.3),
          fish.bend,
          space.isClear(at, 20 + fish.size * space.unit * 0.6),
        );
      });
      mesh.instanceMatrix.needsUpdate = swim.needsUpdate = true;
    });
  }

  function addJellyfish(geometry: THREE.BufferGeometry) {
    const all = [0.14, 0.29, 0.5, 0.63, 0.77, 0.89].map((depth, i) => ({
      depth,
      x: (i % 2 ? 1 : -1) * (0.5 + random() * 0.45),
      z: -2.2 - random() * 3.4,
      size: 0.62 + random() * 0.5,
      phase: random(),
      glow: 0,
    }));
    const { mesh, swim } = crowd(geometry, "jellyfish", shared, all.length, {
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
    });
    groups.swimmers.add(mesh);
    const at = new THREE.Vector3();
    steps.push((t, lapse) => {
      all.forEach((one, i) => {
        // Each beat takes it up, and between them it sinks.
        const beat = t * 1.7 + one.phase * TURN;
        at.set(
          one.x * space.half * (1 - one.z / EYE) + wave(t, 31, one.phase) * 0.5,
          space.floor * one.depth +
            wave(t, 23, one.phase) * 0.7 -
            Math.cos(beat) * 0.09,
          one.z,
        );
        const touched = space.touch(at, 1.7);
        const glow = (space.isNight ? 0.34 : 0) + touched * 0.6;
        one.glow += (glow - one.glow) * (lapse ? Math.min(1, lapse * 4) : 1);
        euler.set(
          wave(t, 13, one.phase) * 0.2,
          i,
          wave(t, 11, one.phase) * 0.22,
        );
        matrix.compose(at, spin.setFromEuler(euler), size.setScalar(one.size));
        mesh.setMatrixAt(i, matrix);
        swim.setXYZW(i, beat, 1, one.glow, space.isClear(at, 60));
      });
      mesh.instanceMatrix.needsUpdate = swim.needsUpdate = true;
    });
  }

  // They go up in short trails, the biggest ones first.
  function addBubbles() {
    const drop = new THREE.IcosahedronGeometry(0.06, 0);
    drop.setAttribute(
      "color",
      new THREE.Float32BufferAttribute(
        new Array(drop.getAttribute("position").count * 3).fill(1),
        3,
      ),
    );
    const [trails, each] = [8, 5];
    const { mesh } = crowd(drop, "still", shared, trails * each, {
      transparent: true,
      opacity: 0.5,
      emissive: "#8fd6d3",
      emissiveIntensity: 0.5,
    });
    groups.swimmers.add(mesh);
    const sources = Array.from({ length: trails }, (_, i) => [
      (i * 0.382 + random() * 0.2) % 1,
      (i + random() * 0.6) / trails,
      random(),
    ]);
    const at = new THREE.Vector3();
    steps.push((t) => {
      for (let i = 0; i < trails * each; i++) {
        const [a, b, c] = sources[i % trails];
        const row = Math.floor(i / trails);
        const behind = row * (0.26 + ((i * 0.618) % 1) * 0.2);
        const up = b + (t * (0.34 + c * 0.16) - behind) / -space.floor;
        at.set(
          (a * 2 - 1) * space.half * 1.05 + wave(t - behind, 2.6 + c) * 0.09,
          space.floor * (1 - (up - Math.floor(up))),
          -0.4 - c * 2.2,
        );
        euler.set(0, i + t * 0.6, 0);
        matrix.compose(
          at,
          spin.setFromEuler(euler),
          size.setScalar(
            (1.1 - row * 0.17) * (0.75 + c * 0.6) * space.isClear(at),
          ),
        );
        mesh.setMatrixAt(i, matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    });
  }

  return {
    add(shoal: THREE.Object3D) {
      for (const kind of Object.keys(kinds) as Kind[])
        addSchool(kind, meshOf(shoal, kind).geometry);
      addJellyfish(meshOf(shoal, "jellyfish").geometry);
      addBubbles();
    },
    update(t: number, lapse: number) {
      if (groups.swimmers.visible) for (const step of steps) step(t, lapse);
    },
  };
}
