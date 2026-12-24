// Moves the parts of a character by name. Every pose starts from the resting
// one, so a gesture only says what changes.
import * as THREE from "three";

const RADIANS = Math.PI / 180;
const eyeKinds = ["open", "happy", "closed", "heart"] as const;
const mouthKinds = ["mouthOpen", "mouthSmile", "mouthSad", "mouthO"] as const;

export type Eyes = (typeof eyeKinds)[number];
export type Mouth = (typeof mouthKinds)[number] | "none";

export class Rig {
  private parts = new Map<
    string,
    {
      node: THREE.Object3D;
      at: THREE.Vector3;
      turn: THREE.Quaternion;
      size: THREE.Vector3;
      visible: boolean;
    }
  >();

  constructor(public object: THREE.Object3D) {
    object.traverse((node) => {
      if (node.name && !this.parts.has(node.name))
        this.parts.set(node.name, {
          node,
          at: node.position.clone(),
          turn: node.quaternion.clone(),
          size: node.scale.clone(),
          visible: node.visible,
        });
    });
  }

  rest() {
    for (const { node, at, turn, size, visible } of this.parts.values()) {
      node.position.copy(at);
      node.quaternion.copy(turn);
      node.scale.copy(size);
      node.visible = visible;
    }
    this.face("open", "none");
  }

  get(name: string) {
    return this.parts.get(name)?.node;
  }

  move(name: string, x: number, y = 0, z = 0) {
    this.get(name)?.position.add(new THREE.Vector3(x, y, z));
  }

  /** In degrees, around the axes of the part that holds it. */
  turn(name: string, x: number, y = 0, z = 0) {
    this.get(name)?.quaternion.premultiply(
      new THREE.Quaternion().setFromEuler(
        new THREE.Euler(x * RADIANS, y * RADIANS, z * RADIANS),
      ),
    );
  }

  scale(name: string, x: number, y = x, z = x) {
    this.get(name)?.scale.multiply(new THREE.Vector3(x, y, z));
  }

  /** Puts a part where another one is, plus some distance. Both must be under
   *  the body. */
  hold(name: string, by: string, [x, y, z] = [0, 0, 0]) {
    const [node, hand] = [this.get(name), this.get(by)];
    if (!node?.parent || !hand) return;
    hand.updateWorldMatrix(true, false);
    node.position
      .copy(
        node.parent.worldToLocal(hand.getWorldPosition(new THREE.Vector3())),
      )
      .add(new THREE.Vector3(x, y, z));
  }

  /** Turns an arm so that its hand points to another part. */
  reach(arm: string, hand: string, to: string) {
    const nodes = [arm, hand, to].map((name) => this.get(name));
    const [shoulder, palm, goal] = nodes;
    const parent = shoulder?.parent;
    if (!parent || !palm || !goal) return;
    const [now, wanted] = [palm, goal].map((node) => {
      node.updateWorldMatrix(true, false);
      return parent
        .worldToLocal(node.getWorldPosition(new THREE.Vector3()))
        .sub(shoulder.position)
        .normalize();
    });
    shoulder.quaternion.premultiply(
      new THREE.Quaternion().setFromUnitVectors(now, wanted),
    );
  }

  /** Stretches a part of one unit, which points down, between two others. */
  between(name: string, from: string, to: string) {
    const [node, a, b] = [this.get(name), this.get(from), this.get(to)];
    if (!node?.parent || !a || !b) return;
    a.updateWorldMatrix(true, false);
    b.updateWorldMatrix(true, false);
    const start = node.parent.worldToLocal(
      a.getWorldPosition(new THREE.Vector3()),
    );
    const end = node.parent.worldToLocal(
      b.getWorldPosition(new THREE.Vector3()),
    );
    const along = end.sub(start);
    const length = along.length();
    node.position.copy(start);
    node.scale.set(1, length, 1);
    node.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, -1, 0),
      along.divideScalar(length || 1),
    );
  }

  show(name: string, visible = true) {
    const node = this.get(name);
    if (node) node.visible = visible;
  }

  /** Flattens or stretches the body, which keeps its volume. */
  squash(amount: number) {
    const tall = 1 - amount;
    const wide = 1 / Math.sqrt(tall);
    this.scale("body", wide, tall, wide);
  }

  /** Up is positive on both sides. */
  arms(left: number, right = left) {
    const lift = this.object.userData.lift ?? 1;
    this.turn("armL", 0, 0, -left * lift);
    this.turn("armR", 0, 0, right * lift);
  }

  /** Each stretch bends on top of the one before. Positive curls inwards. */
  whiskers(base: number, bend = 0, [left, right] = [1, 1]) {
    for (let i = 1; i <= 5; i++) {
      const turn = i === 1 ? base : bend;
      this.turn(`whiskerL${i}`, 0, 0, -turn * left);
      this.turn(`whiskerR${i}`, 0, 0, turn * right);
    }
  }

  face(eyes: Eyes | [left: Eyes, right: Eyes], mouth: Mouth) {
    const [left, right] = Array.isArray(eyes) ? eyes : [eyes, eyes];
    for (const kind of eyeKinds) {
      this.show(`${kind}L`, kind === left);
      this.show(`${kind}R`, kind === right);
    }
    for (const kind of mouthKinds) this.show(kind, kind === mouth);
  }

  /** 0 leaves the lids as they are at rest, and 1 closes them. */
  blink(closed: number) {
    if (closed > 0.85) {
      for (const side of ["L", "R"]) {
        if (this.get(`open${side}`)?.visible) {
          this.show(`open${side}`, false);
          this.show(`closed${side}`);
        }
      }
      return;
    }
    for (const side of ["L", "R"]) {
      const lid = this.parts.get(`lid${side}`);
      if (lid) lid.node.position.y = lid.at.y * (1 - closed * 0.9);
    }
  }

  /** Where the pupils go: -1 to 1 to each side, and up. */
  look(x: number, y = 0) {
    for (const side of ["L", "R"]) {
      const pupil = this.parts.get(`pupil${side}`);
      const lid = this.parts.get(`lid${side}`);
      if (!pupil || !lid) continue;
      const reach = 0.075;
      pupil.node.position.set(x * reach, y * reach, 0);
    }
  }
}

type Stop = [at: number, value: number];

export const smooth = (t: number) => t * t * (3 - 2 * t);
export const settle = (t: number) => 1 - (1 - t) ** 3;

/** Goes from stop to stop, slowing down at each one. */
export function keys(t: number, stops: Stop[], ease = smooth) {
  if (t <= stops[0][0]) return stops[0][1];
  for (let i = 1; i < stops.length; i++) {
    const [[from, a], [to, b]] = [stops[i - 1], stops[i]];
    if (t < to) return a + (b - a) * ease((t - from) / (to - from));
  }
  return stops[stops.length - 1][1];
}

/** A bounce that dies down, from 1 to 0. */
export const wobble = (t: number, speed = 3, damping = 5) =>
  t <= 0 ? 0 : Math.exp(-t * damping) * Math.cos(t * speed * Math.PI * 2);

export const wave = (t: number, seconds: number, phase = 0) =>
  Math.sin((t / seconds + phase) * Math.PI * 2);
