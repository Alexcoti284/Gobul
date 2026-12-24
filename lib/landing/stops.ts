// What the line finds on its way down, and the bottom where it ends.
import * as THREE from "three";

import { keys, wave, wobble } from "@/lib/characters/rig";

import {
  adopt,
  glide,
  leader,
  meshOf,
  performer,
  place,
  type Models,
  type Stage,
} from "./actors";
import { facets } from "./shaders";

export const stopGroups = [
  "lure",
  "worm",
  "board",
  "spot",
  "chest",
  "left",
  "right",
  "floor",
] as const;

type Stops = [at: number, value: number][];
/** What a fish does around a hook, over and over. The hook is at zero, and the
 *  fish comes from the right. */
type Hunt = {
  seconds: number;
  x: Stops;
  y: Stops;
  z: Stops;
  turns: Stops; // whole turns; at zero it looks at the hook
  mouth: Stops;
  bites: number[]; // when the hook feels it
};

/** The bass keeps still, goes for it at once and swims away. */
const strike: Hunt = {
  seconds: 11.5,
  x: [
    [0, 2.2],
    [2.6, 1.95],
    [3.5, 2.25],
    [3.85, 1.2],
    [4.3, 1.35],
    [4.9, 2.1],
    [5.8, 3.9],
    [6.9, 5.2],
    [7.9, 5.1],
    [9.2, 3.7],
    [11.5, 2.2],
  ],
  y: [
    [0, -1.35],
    [2.6, -1.3],
    [3.5, -1.36],
    [3.85, -1.42],
    [4.9, -1.75],
    [6.4, -1.95],
    [8, -1.3],
    [9.6, -1.2],
    [11.5, -1.35],
  ],
  z: [
    [0, 0],
    [4.2, 0],
    [5, -0.9],
    [6.2, -2.1],
    [7.4, -1.4],
    [8.6, -0.1],
    [11.5, 0],
  ],
  turns: [
    [0, 0],
    [4.1, 0],
    [4.7, -0.2],
    [5.3, -0.42],
    [6.5, -0.54],
    [7.6, -0.8],
    [8.5, -0.98],
    [11.5, -1],
  ],
  mouth: [
    [3.55, 0],
    [3.75, 1],
    [3.9, 0.9],
    [4, 0],
    [4.25, 0.35],
    [4.45, 0],
  ],
  bites: [3.86],
};

/** The bream takes its time: it tries, thinks about it and tries again. */
const nibble: Hunt = {
  seconds: 13,
  x: [
    [0, 2.4],
    [2.4, 1.8],
    [3, 1.5],
    [3.5, 1.78],
    [4.3, 1.48],
    [5, 1.85],
    [6, 1.5],
    [6.6, 1.95],
    [7.8, 3.1],
    [9, 4.4],
    [9.9, 4.5],
    [11.2, 3.5],
    [13, 2.4],
  ],
  y: [
    [0, -1.75],
    [2.4, -1.62],
    [4.3, -1.55],
    [6, -1.6],
    [7.8, -2.1],
    [9.2, -2.2],
    [11, -1.7],
    [13, -1.75],
  ],
  z: [
    [0, 0],
    [6.4, 0],
    [7.6, -1],
    [8.8, -1.7],
    [10, -0.8],
    [11, 0],
    [13, 0],
  ],
  turns: [
    [0, 0],
    [6.4, 0],
    [7.2, -0.25],
    [8.2, -0.47],
    [9.2, -0.6],
    [10.2, -0.86],
    [11.2, -1],
    [13, -1],
  ],
  mouth: [
    [2.8, 0],
    [2.98, 0.8],
    [3.12, 0],
    [4.1, 0],
    [4.28, 0.9],
    [4.42, 0],
    [5.8, 0],
    [5.98, 1],
    [6.12, 0],
  ],
  bites: [3.02, 4.32, 6.02],
};

const TURN = Math.PI * 2;

export function createStops({
  space,
  shared,
  materials,
  groups,
}: Stage<(typeof stopGroups)[number]>) {
  const steps: Partial<
    Record<keyof typeof groups, (t: number, lapse: number) => void>
  > = {};
  const lock = new THREE.Object3D(); // of the chest, where the line ends
  let [isChestSeen, isChestOpen] = [false, false];

  function hunter(fish: THREE.Object3D, hunt: Hunt, size: number) {
    const swim = new THREE.Vector4(0, 1, 0, 1);
    const bent = facets("fish", { ...shared, uSwim: { value: swim } });
    adopt(fish, materials, bent);
    // Names are not repeated in a file, so the ones of the second fish end in a
    // number.
    const [left, right] = ["finL", "finR"].map((side) => {
      const fin = fish.children.find(({ name }) => name.startsWith(side))!;
      (fin.children[0] as THREE.Mesh).material = materials.still;
      return fin;
    });
    const body = fish.children.find(
      (child): child is THREE.Mesh => child instanceof THREE.Mesh,
    )!;
    let beat = 0;
    return (t: number, lapse: number) => {
      const age = t % hunt.seconds;
      const at = (track: "x" | "y" | "z" | "turns", later = 0) =>
        glide(age + later, hunt[track]);
      const speed =
        Math.hypot(
          at("x", 0.05) - at("x"),
          at("y", 0.05) - at("y"),
          at("z", 0.05) - at("z"),
        ) / 0.05;
      const turning = ((at("turns", 0.05) - at("turns")) * TURN) / 0.05;
      beat += lapse * (4.2 + speed * 6);
      swim.set(
        beat,
        0.62 + Math.min(1.1, speed * 0.4),
        THREE.MathUtils.clamp(turning * -0.17, -0.7, 0.7),
        1,
      );
      place(
        fish,
        [at("x"), at("y") + wave(t, 4.2) * 0.05, at("z")],
        [0, at("turns") * TURN - 0.16 + wave(t, 5) * 0.05, wave(t, 6.1) * 0.03],
        size,
      );
      body.morphTargetInfluences![0] = keys(age, hunt.mouth);
      const row = Math.sin(beat * 0.8) * 0.4;
      left.rotation.set(0, -0.55 - row, row * 0.5);
      right.rotation.set(0, 0.55 - row, -row * 0.5);
    };
  }
  /** What a hook does when they bite it. */
  const pull = ({ seconds, bites }: Hunt, t: number) =>
    bites.reduce((sum, at) => sum + wobble((t % seconds) - at, 2.2, 2.6), 0);

  function addFish({ lure, worm, shoal }: Models) {
    if (lure && shoal) {
      const bass = hunter(shoal.getObjectByName("bass")!, strike, 1.12);
      adopt(lure, materials);
      groups.lure.add(leader(0.36), lure, shoal.getObjectByName("bass")!);
      steps.lure = (t, lapse) => {
        place(
          lure,
          [0, -0.35, 0],
          [0, wave(t, 6) * 0.5, wave(t, 3.1) * 0.12 - pull(strike, t) * 0.75],
        );
        bass(t, lapse);
      };
    }
    if (worm && shoal) {
      const fish = shoal.getObjectByName("bream")!;
      const bream = hunter(fish, nibble, 1.12);
      adopt(worm, materials);
      meshOf(worm, "body").material = materials.worm;
      // It comes from the other side.
      const mirror = new THREE.Group();
      mirror.scale.x = -1;
      mirror.add(fish);
      groups.worm.add(leader(0.56), worm, mirror);
      steps.worm = (t, lapse) => {
        place(
          worm,
          [0, -0.55, 0],
          [0, wave(t, 7) * 0.35, wave(t, 3.4) * 0.1 + pull(nibble, t) * 0.3],
        );
        bream(t, lapse);
      };
    }
  }

  function addBoard(board: THREE.Object3D, kingfish: THREE.Object3D) {
    adopt(board, materials);
    adopt(kingfish, materials);
    const swing = new THREE.Group();
    swing.add(
      place(board, [0, -1.95, 0]),
      place(kingfish, [-0.55, -1.62, 0.16], [0, 0, 0], 1.45),
    );
    kingfish.scale.z *= 0.72;
    groups.board.add(swing);
    steps.board = (t) =>
      swing.rotation.set(-0.12, wave(t, 6.4) * 0.05, wave(t, 5.3) * 0.02);
  }

  function addReef(
    reef: THREE.Object3D,
    kelp: THREE.Object3D,
    pop: THREE.Object3D,
  ) {
    adopt(reef, materials);
    adopt(kelp, materials, materials.kelp);
    const strand = (i: number, at: number[], size: number) =>
      place(
        kelp.children[i % kelp.children.length].clone(),
        at,
        [0, i * 1.9, 0],
        size,
      );
    const pick = (name: string) => reef.getObjectByName(name)!;

    // Pop looks after the spot, and takes the colour of the rock when somebody
    // comes near.
    const shy = new THREE.Vector4(0, 1, 0, 1);
    adopt(pop, materials, facets("shy", { ...shared, uSwim: { value: shy } }));
    const pin = pick("pin");
    groups.spot.add(
      place(pick("ledge"), [0, 0, 0]),
      place(pin, [1.05, 0.42, -0.25], [0, -0.3, 0], 0.9),
      // She leans with the rock, so that her eight arms rest on it.
      place(pop, [-0.42, 0.46, 0], [0.2, 0.18, 0], 0.76),
      ...[
        [1, -1.85, 0.5, -0.7, 0.74],
        [2, -2.5, 0.58, -0.2, 0.7],
        [3, 0.4, 0.42, -1, 0.62],
        [0, 1.75, 0.23, -0.5, 0.62],
        [1, -3.1, 0.66, -1, 0.9],
      ].map(([i, x, y, z, size]) => strand(i, [x, y, z], size)),
    );
    const keeper = performer("pop", pop);
    const head = new THREE.Vector3();
    steps.spot = (t, lapse) => {
      pop.getWorldPosition(head);
      head.y += 0.8;
      const near = space.touch(head, 2.2);
      const isShy = near > 0.25;
      shy.z +=
        ((isShy ? 0.88 : 0) - shy.z) * Math.min(1, lapse * (isShy ? 5 : 1.4));
      if (isShy && keeper.isResting) keeper.play("hide");
      keeper.update(t);
      pin.position.y = 0.42 + Math.abs(wave(t, 3.6)) * 0.07;
      pin.rotation.y = -0.3 + wave(t, 7.2) * 0.3;
    };

    groups.left.add(
      pick("left"),
      place(pick("amphora"), [2.5, 0.05, 1.9], [0, -0.5, 0]),
      ...[
        [3, 0.7, 0, -2.6, 1.05],
        [2, 1.9, 0, -1.9, 1],
        [1, 2.7, 0, -1, 0.9],
        [3, -1.2, 2.2, -2.2, 0.8],
        [0, 4, 0, 0.4, 0.7],
        [1, 0.2, 0, 1.6, 0.6],
      ].map(([i, x, y, z, size]) => strand(i, [x, y, z], size)),
    );
    groups.right.add(
      pick("right"),
      place(pick("starfish"), [-0.7, 0.1, 2]),
      ...[
        [2, -2.9, 0, -1.6, 1],
        [3, -1.9, 0, -2.9, 1.1],
        [1, -1.5, 0, 1.5, 0.7],
        [0, -4.1, 0, 0.5, 0.8],
        [2, 4, 0, 1.2, 0.8],
      ].map(([i, x, y, z, size]) => strand(i + 1, [x, y, z], size)),
    );
    groups.floor.add(pick("buried"));
  }

  function addChest(chest: THREE.Object3D, cranc: THREE.Object3D) {
    adopt(chest, materials);
    adopt(cranc, materials);
    groups.chest.add(
      // With room for the crab to run without stepping on it.
      place(chest, [1.38, 0.05, -0.2], [0, -0.22, 0], 1.35),
      place(cranc, [-1.26, 0.05, 0.4], [0, 0.2, 0], 0.76),
    );
    const box = performer("chest", chest);
    lock.position.set(0, 0.04, 1.03);
    chest.getObjectByName("lid")!.add(lock);
    const crab = performer("cranc", cranc);
    const [head, look] = [new THREE.Vector3(), new THREE.Vector2()];
    steps.chest = (t) => {
      box.update(t);
      crab.update(t);
      if (space.finger.here && crab.isResting) {
        cranc.getWorldPosition(head);
        head.y += 0.9;
        space.onGlass(head, look);
        look.sub(space.finger.at).multiplyScalar(-0.5 * space.finger.here);
        crab.rig.look(
          THREE.MathUtils.clamp(look.x, -1, 1),
          THREE.MathUtils.clamp(look.y, -1, 1),
        );
      }
      // It opens for those who get this far.
      if (isChestOpen === isChestSeen) return;
      isChestOpen = isChestSeen;
      if (isChestOpen) {
        box.hold("open");
        crab.play("cheer", 2);
      } else box.play("ready", Infinity);
    };
  }

  return {
    lock,
    get isChestOpen() {
      return isChestOpen;
    },
    add(models: Models) {
      const { board, kingfish, reef, kelp, pop, chest, cranc } = models;
      addFish(models);
      if (board && kingfish) addBoard(board, kingfish);
      if (reef && kelp && pop) addReef(reef, kelp, pop);
      if (chest && cranc) addChest(chest, cranc);
    },
    update(t: number, lapse: number) {
      for (const name of stopGroups)
        if (groups[name].visible) steps[name]?.(t, lapse);
    },
    seeChest(isSeen: boolean) {
      isChestSeen = isSeen;
    },
  };
}
