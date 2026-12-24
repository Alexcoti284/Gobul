// Moves the parts of a character by name. Every pose starts from the resting
// one, so a gesture only says what changes.
import * as THREE from "three";

const RADIANS = Math.PI / 180;
const sides = ["L", "R"] as const;

export type Eyes = "open" | "happy" | "closed" | "heart";

type Part = {
  node: THREE.Object3D;
  at: THREE.Vector3;
  turn: THREE.Quaternion;
  size: THREE.Vector3;
  visible: boolean;
};

type Leg = {
  hip: THREE.Object3D; // moves with the body
  thigh: THREE.Object3D;
  shin: THREE.Object3D;
  foot: THREE.Object3D; // stays on the ground
  knee: THREE.Vector3; // from the hip, at rest
  sole: THREE.Vector3; // from the knee, at rest
  bend: THREE.Vector3; // to which side the knee goes
};

const place = (node: THREE.Object3D) => {
  node.updateWorldMatrix(true, false);
  return node.getWorldPosition(new THREE.Vector3());
};
const rotation = (a: THREE.Vector3, b: THREE.Vector3) =>
  new THREE.Quaternion().setFromUnitVectors(
    a.clone().normalize(),
    b.clone().normalize(),
  );

export class Rig {
  private parts = new Map<string, Part>();
  private legs: Leg[] = [];
  /** How much of its turns to the sides the body does. */
  yaw = 1;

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
    for (const [name, { node: foot }] of this.parts) {
      if (!name.startsWith("foot")) continue;
      const [hip, thigh, shin] = ["hip", "thigh", "shin"].map((kind) =>
        this.get(name.replace("foot", kind))!,
      );
      const knee = shin.position.clone();
      const way = foot.position.clone().sub(thigh.position);
      const bend = knee
        .clone()
        .addScaledVector(way, -knee.dot(way) / way.lengthSq())
        .normalize();
      this.legs.push({
        hip,
        thigh,
        shin,
        foot,
        knee,
        sole: way.sub(knee),
        bend,
      });
    }
  }

  rest() {
    for (const part of this.parts.values()) this.restore(part);
    this.eyes("open");
    this.mouth(0);
  }

  private restore({ node, at, turn, size, visible }: Part) {
    node.position.copy(at);
    node.quaternion.copy(turn);
    node.scale.copy(size);
    node.visible = visible;
    return node;
  }

  /** What depends on where the rest ended up. It goes after every pose. */
  finish() {
    // A hat leans on its brim: the more it tilts, the higher it goes.
    const hat = this.parts.get("hat");
    if (hat) {
      const lean = (turn: THREE.Quaternion) =>
        Math.sqrt(1 - new THREE.Vector3(0, 1, 0).applyQuaternion(turn).y ** 2);
      hat.node.position.y +=
        Math.max(0, lean(hat.node.quaternion) - lean(hat.turn)) * 0.34;
    }
    // Every leg follows its hip, and bends to keep the foot in its place.
    for (const { hip, thigh, shin, foot, knee, sole, bend } of this.legs) {
      const from = this.object.worldToLocal(place(hip));
      const way = foot.position.clone().sub(from);
      const [a, b] = [knee.length(), sole.length()];
      const far = Math.min(way.length(), (a + b) * 0.999);
      way.normalize();
      const along = (a * a - b * b + far * far) / (2 * far);
      const aside = bend
        .clone()
        .addScaledVector(way, -bend.dot(way))
        .normalize();
      const joint = way
        .clone()
        .multiplyScalar(along)
        .addScaledVector(aside, Math.sqrt(Math.max(0, a * a - along * along)));
      thigh.position.copy(from);
      thigh.quaternion.copy(rotation(knee, joint));
      shin.quaternion.copy(
        rotation(
          sole,
          way
            .multiplyScalar(far)
            .sub(joint)
            .applyQuaternion(thigh.quaternion.clone().invert()),
        ),
      );
    }
  }

  get(name: string) {
    return this.parts.get(name)?.node;
  }

  move(name: string, x: number, y = 0, z = 0) {
    this.get(name)?.position.add(new THREE.Vector3(x, y, z));
  }

  /** In degrees, around the axes of the part that holds it. */
  turn(name: string, x: number, y = 0, z = 0) {
    if (name === "body") y *= this.yaw;
    this.get(name)?.quaternion.premultiply(
      new THREE.Quaternion().setFromEuler(
        new THREE.Euler(x * RADIANS, y * RADIANS, z * RADIANS),
      ),
    );
  }

  scale(name: string, x: number, y = x, z = x) {
    this.get(name)?.scale.multiply(new THREE.Vector3(x, y, z));
  }

  show(name: string, visible = true) {
    const node = this.get(name);
    if (node) node.visible = visible;
  }

  /** Puts a part where another one is, plus some distance. Both must be under
   *  the body. */
  hold(name: string, by: string, [x, y, z] = [0, 0, 0]) {
    const [node, hand] = [this.get(name), this.get(by)];
    if (!node?.parent || !hand) return;
    node.position
      .copy(node.parent.worldToLocal(place(hand)))
      .add(new THREE.Vector3(x, y, z));
  }

  /** Turns an arm so that its hand points to another part. */
  reach(arm: string, hand: string, to: string) {
    const [shoulder, palm, goal] = [arm, hand, to].map((name) =>
      this.get(name),
    );
    const parent = shoulder?.parent;
    if (!parent || !palm || !goal) return;
    const from = (node: THREE.Object3D) =>
      parent.worldToLocal(place(node)).sub(shoulder.position);
    shoulder.quaternion.premultiply(rotation(from(palm), from(goal)));
  }

  /** Stretches a part of one unit, which points down, between two others. */
  between(name: string, from: string, to: string) {
    const [node, a, b] = [this.get(name), this.get(from), this.get(to)];
    if (!node?.parent || !a || !b) return;
    const [start, end] = [a, b].map((one) =>
      node.parent!.worldToLocal(place(one)),
    );
    const along = end.sub(start);
    node.position.copy(start);
    node.scale.set(1, along.length(), 1);
    node.quaternion.copy(rotation(new THREE.Vector3(0, -1, 0), along));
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
    // An arm without bones straightens as it goes up.
    this.curl(left * -0.1, right * -0.1);
  }

  /** Bends each stretch of an arm on top of the one before. */
  curl(left: number, right = left) {
    for (let i = 2; i <= 5; i++) {
      this.turn(`armL${i}`, 0, 0, -left);
      this.turn(`armR${i}`, 0, 0, right);
    }
  }

  /** The same for the whiskers. Positive curls inwards. */
  whiskers(base: number, bend = 0, [left, right] = [1, 1]) {
    for (let i = 1; i <= 5; i++) {
      const turn = i === 1 ? base : bend;
      this.turn(`whiskerL${i}`, 0, 0, -turn * left);
      this.turn(`whiskerR${i}`, 0, 0, turn * right);
    }
  }

  /** The feet leave the ground, or go somewhere else. */
  feet(x: number, y: number, z = 0) {
    const way = new THREE.Vector3(x, y, z);
    for (const { foot } of this.legs) foot.position.add(way);
    this.move("legL", x, y, z);
    this.move("legR", x, y, z);
  }

  /** "happy" and "closed" bring the lids down, and draw the line of the lashes
   *  up or down. A heart takes the place of the whole eye. */
  eyes(kind: Eyes | [left: Eyes, right: Eyes], amount = 1) {
    sides.forEach((side, i) => {
      const one = Array.isArray(kind) ? kind[i] : kind;
      for (const layer of ["white", "pupil", "lid"])
        this.show(layer + side, one !== "heart");
      this.show(`heart${side}`, one === "heart");
      const closed = one === "happy" || one === "closed" ? amount : 0;
      this.lid(side, closed, one === "happy" ? "happy" : "closed");
    });
  }

  private lid(side: string, closed: number, lashes: "happy" | "closed") {
    const lid = this.parts.get(`lid${side}`);
    if (!lid) return;
    lid.node.quaternion.copy(lid.turn);
    this.turn(`lid${side}`, lid.node.userData.shut * closed);
    lid.node.userData.closed = closed;
    // Once it is down, the line of the lashes takes the place of its rim.
    const isShut = closed > 0.93;
    this.show(`rim${side}`, !isShut);
    for (const line of ["happy", "closed"])
      this.show(line + side, isShut && line === lashes);
  }

  /** From how the lids are, 1 closes them and less than 0 opens them more. */
  blink(amount: number) {
    if (!amount) return;
    for (const side of sides) {
      const lid = this.get(`lid${side}`);
      const now = lid?.userData.closed ?? 1;
      if (!lid?.visible || now > 0.93) continue;
      this.lid(side, now + (amount > 0 ? 1 - now : 1) * amount, "closed");
    }
  }

  /** Where the pupils go: -1 to 1 to each side, and up. */
  look(x: number, y = 0, [left, right] = [1, 1]) {
    this.turn("pupilL", y * -20, x * left * 28);
    this.turn("pupilR", y * -20, x * right * 28);
  }

  /** Opens the only mouth there is: 1 is wide open, and less than 0, sad. */
  mouth(open: number, wide = 1) {
    const jaw = this.parts.get("jaw");
    if (jaw) {
      jaw.node.quaternion.copy(jaw.turn);
      this.turn("jaw", Math.max(0, open) * 26);
    }
    const mouth = this.get("mouth");
    if (!mouth) return;
    const lips = mouth.children[0] as THREE.Mesh;
    lips.morphTargetInfluences![0] = Math.max(0, open);
    // The skin curves back to the sides, so a narrow mouth is also flatter.
    mouth.scale.set(wide, open < 0 ? 1 + 2 * open || 0.01 : 1, wide * wide);
    // What hangs from the lower lip goes down with it.
    const chin = this.parts.get("chin");
    chin?.node.position.setY(
      chin.at.y - Math.max(0, open) * mouth.userData.height,
    );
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
