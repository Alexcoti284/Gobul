// The 3D scene of the landing: a boat on the sea, and what its line meets on the
// way to the bottom. The screen is like the glass of an aquarium: what touches
// it moves exactly as the text does, and the rest is behind. The same code draws
// the live scene and the still pictures (scripts/art/landing.ts).
import * as THREE from "three";

import { gestures, perform, type GestureName } from "@/lib/characters/gestures";
import { keys, Rig, wave } from "@/lib/characters/rig";

import {
  columns,
  stages,
  type Mood,
  type PanoramaName,
  type StageName,
} from "./layout";
import { carpet, curtain, randomFrom, ripples, thread } from "./meshes";
import { edgeShader, facets, sandShader, seaShader, swellAt } from "./shaders";

export type ModelName =
  | "boat"
  | "gobul"
  | "fishing-rod"
  | "coast"
  | "lure"
  | "worm"
  | "kingfish"
  | "trout"
  | "board"
  | "reef"
  | "kelp"
  | "chest"
  | "cranc";

type Box = { left: number; top: number; width: number };
/** Everything here is in CSS pixels from the top left corner of the page. */
export type Page = {
  width: number;
  height: number; // of the screen
  water: number; // where the sea starts
  ground: number; // and where it ends
  bottom: number; // end of the scene
  boxes: Partial<Record<StageName, Box>>;
  words: (Box & { bottom: number })[]; // the line does not cross them
};
/** The part of the page to draw, and the point it is looked at from. */
export type View = {
  left: number;
  top: number;
  width: number;
  height: number;
  eye: [x: number, y: number];
};

const [AIR, WATER, GLASS] = [1, 2, 3];
const WAVES = 0.13; // how high they can be
const BOAT = 1.15; // how far behind the glass
const STEPS = 40; // of the line from one thing to the next

// ---- Colours ----------------------------------------------------------------

/** As it is written in CSS, without turning it into light. */
const plain = (color: string) =>
  new THREE.Color().setStyle(color, THREE.LinearSRGBColorSpace);

const tones: Record<
  Mood,
  {
    sea: string[]; // dark, light, dark and light below, and the edge
    sand: string[];
    // Sky, ground, sun and rim, each one with its strength.
    air: [string, string, number, string, number, string, number];
    water: [string, string, number, string, number, string, number];
  }
> = {
  light: {
    sea: ["#4f929c", "#b7d6d3", "#2a7482", "#8fd0cb", "#a5d3d1"],
    sand: ["#8b7f73", "#dcc79f"],
    air: ["#f0f9f9", "#a39bab", 2.3, "#fff2df", 1.9, "#cfeef7", 1.2],
    water: ["#e2f3ee", "#5d8791", 2.1, "#fff0d2", 1.7, "#bdeaea", 1],
  },
  dark: {
    sea: ["#17394c", "#47798c", "#123745", "#3f8490", "#4f8b99"],
    sand: ["#2d3a46", "#77797a"],
    air: ["#86abc9", "#2b3b54", 1.15, "#bcd5ee", 1, "#a8d5ec", 0.9],
    water: ["#a3c6d4", "#33505f", 1.8, "#d9e6e6", 1.1, "#8ccad6", 0.8],
  },
};

function toLayers(object: THREE.Object3D, ...layers: number[]) {
  object.traverse((node) => {
    node.layers.disableAll();
    for (const layer of layers) node.layers.enable(layer);
  });
  return object;
}

/** Someone of the cast, already in place, who goes back to resting after each
 *  gesture. */
function performer(object: THREE.Object3D, rest: GestureName) {
  const rig = new Rig(object);
  let [name, since, until] = [rest, 0, Infinity];
  let now = 0;
  return {
    /** It can start halfway, to go on from a still picture. */
    play(gesture: GestureName, times = 1, from = 0) {
      [name, since] = [gesture, now - from];
      until = since + gestures[gesture].seconds * times;
    },
    /** Stays in the last pose. */
    hold(gesture: GestureName) {
      [name, since, until] = [gesture, now, Infinity];
    },
    update(t: number) {
      now = t;
      if (t >= until) [name, since, until] = [rest, t, Infinity];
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

// ---- The scene --------------------------------------------------------------

export function createWorld() {
  const shared = {
    uTime: { value: 0 },
    uEye: { value: 10 },
    uPixels: { value: 1 },
    uNight: { value: 0 },
    uWindow: { value: new THREE.Vector4() },
    uFog: { value: new THREE.Vector3() },
    uSky: { value: [0, 1].map(() => new THREE.Color()) },
    uSea: { value: [0, 1, 2, 3].map(() => new THREE.Color()) },
    uTones: { value: [0, 1, 2, 3, 4].map(() => new THREE.Color()) },
    uSand: { value: [0, 1].map(() => new THREE.Color()) },
    uBoat: { value: new THREE.Vector3() },
  };
  const materials = {
    still: facets("still", shared),
    mouth: facets("still", shared),
    lamp: facets("lamp", shared),
    fish: facets("fish", shared),
    kelp: facets("kelp", shared),
  };

  const scene = new THREE.Scene();
  const camera = new THREE.Camera();
  const sky = new THREE.HemisphereLight();
  const sun = new THREE.DirectionalLight();
  const rim = new THREE.DirectionalLight();
  const lamp = new THREE.PointLight("#ffffff", 0, 9, 1.3);
  sun.position.set(-3, 4.2, 6);
  rim.position.set(3.5, 3.2, -4);
  for (const light of [sky, sun, rim, lamp]) light.layers.enableAll();
  scene.add(sky, sun, rim, lamp);

  const stageNames = Object.keys(stages) as StageName[];
  const groupNames = [
    ...stageNames,
    "coast",
    "left",
    "right",
    "starfish",
    "school",
    "bubbles",
  ] as const;
  type GroupName = (typeof groupNames)[number];
  const groups = Object.fromEntries(
    groupNames.map((name) => [name, new THREE.Group()]),
  ) as Record<GroupName, THREE.Group>;
  scene.add(...Object.values(groups));

  const sea = new THREE.Mesh(
    new THREE.BufferGeometry(),
    new THREE.ShaderMaterial({
      ...seaShader,
      uniforms: shared,
      side: THREE.DoubleSide,
    }),
  );
  const edge = new THREE.Mesh(
    new THREE.BufferGeometry(),
    new THREE.ShaderMaterial({
      ...edgeShader,
      uniforms: shared,
      side: THREE.DoubleSide,
      transparent: true,
    }),
  );
  const sandMaterial = new THREE.ShaderMaterial({
    ...sandShader,
    uniforms: shared,
    side: THREE.DoubleSide,
  });
  const sand = new THREE.Mesh(new THREE.BufferGeometry(), sandMaterial);
  const cliff = new THREE.Mesh(new THREE.BufferGeometry(), sandMaterial);
  for (const mesh of [sea, edge, sand, cliff]) mesh.frustumCulled = false;
  toLayers(sea, AIR, WATER);
  toLayers(edge, GLASS);
  toLayers(sand, WATER);
  toLayers(cliff, WATER);
  scene.add(sea, edge, sand, cliff);

  const lineAbove = thread(10);
  const lineBelow = thread(STEPS * 5 + 1);
  toLayers(lineAbove.mesh, AIR);
  toLayers(lineBelow.mesh, WATER);
  lineAbove.mesh.visible = lineBelow.mesh.visible = false;
  scene.add(lineAbove.mesh, lineBelow.mesh);

  let page: Page;
  let mood: Mood = "light";
  let unit = 160; // pixels of a unit
  let floor = -40; // where the sand is
  let half = 5; // of the width of the page
  const updates: Partial<Record<GroupName, (t: number) => void>> = {};
  let gobul: ReturnType<typeof performer> | undefined;
  /** Where the line passes. The gap is next to the spot. */
  const hooks: Partial<Record<StageName | "gap", THREE.Vector3>> = {};
  const rodTip = new THREE.Vector3();
  const lock = new THREE.Object3D(); // of the chest, where the line ends
  let isChestOpen = false;

  const x = (px: number) => (px - page.width / 2) / unit;
  const y = (px: number) => (page.water - px) / unit;

  /** Gives a model our materials, and its real size if it came compressed. */
  function adopt(object: THREE.Object3D, motion: "still" | "fish" | "kelp") {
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
      node.material =
        node.parent?.name === "glass"
          ? materials.lamp
          : open
            ? materials.mouth
            : materials[motion];
    });
    return object;
  }

  const place = (
    object: THREE.Object3D,
    [px, py, pz]: number[],
    [rx, ry, rz]: number[] = [0, 0, 0],
    size = 1,
  ) => {
    object.position.set(px, py, pz);
    object.rotation.set(rx, ry, rz);
    object.scale.setScalar(size);
    return object;
  };

  /** What joins a hook to the line, from the top of its box. */
  const leader = (length: number) => {
    const { mesh, follow } = thread(2);
    follow((i) => new THREE.Vector3(0, -i * length, 0));
    return mesh;
  };

  /** Puts together the models that have arrived. */
  function add(models: Partial<Record<ModelName, THREE.Object3D>>) {
    const { boat, gobul: catfish, coast, lure, worm, kingfish, trout } = models;
    const rod = models["fishing-rod"];
    const { board, reef, kelp, chest, cranc } = models;

    if (boat && catfish && rod) {
      const vessel = adopt(boat, "still");
      const float = vessel.getObjectByName("float")!;
      adopt(catfish, "still");
      adopt(rod, "still");
      vessel.add(
        place(catfish, [-0.3, 0.2, 0.02], [0, -0.22, 0]),
        place(rod, [0.92, 0.36, 0.3]),
      );
      catfish.traverse((node) => {
        if (node.name.startsWith("floatHeart")) node.visible = false;
      });
      gobul = performer(catfish, "idle");
      const tip = new THREE.Object3D();
      tip.position.set(0, 2.7, 0);
      rod.add(tip);
      groups.boat.add(vessel, float);
      toLayers(groups.boat, AIR, WATER);
      lineAbove.mesh.visible = true;

      updates.boat = (t) => {
        const bite = biteAt(t);
        const at = groups.boat.position;
        vessel.position.y = swellAt(at.x, at.z, t) * 0.9 - 0.02;
        vessel.rotation.set(
          wave(t, 5.2) * 0.014,
          0,
          wave(t, 4.3) * 0.022 - bite * 0.012,
        );
        rod.rotation.set(0.16, 0, -0.62 - bite * 0.13 + wave(t, 4.3) * 0.01);
        gobul!.update(t);
        groups.boat.updateMatrixWorld(true);
        tip.getWorldPosition(rodTip);
        const scale = groups.boat.scale.x;
        float.position.set(
          (rodTip.x - at.x) / scale,
          swellAt(rodTip.x, rodTip.z, t) - bite * 0.15 - 0.01,
          (rodTip.z - at.z) / scale,
        );
        float.rotation.set(0, 0, wave(t, 2.3) * 0.1);
        const end = float.getWorldPosition(new THREE.Vector3());
        end.y += 0.24 * scale;
        lineAbove.follow(
          (i) => {
            const point = rodTip.clone().lerp(end, i / 9);
            point.x -= Math.sin((i / 9) * Math.PI) * 0.05 * (1 - bite);
            return point;
          },
          { scale },
        );
      };
    }

    if (coast) {
      groups.coast.add(toLayers(adopt(coast, "still"), AIR));
      const clouds = coast.getObjectByName("clouds")!;
      updates.coast = (t) => clouds.position.set(wave(t, 240) * 2.4, 0, 0);
    }

    if (lure && kingfish) {
      const fish = adopt(kingfish, "fish");
      adopt(lure, "still");
      groups.lure.add(leader(0.36), lure, fish);
      updates.lure = (t) => {
        // It gets closer little by little, and backs off.
        const near = keys(t % 7, [
          [0, 0],
          [3.4, 0.75],
          [3.8, 1],
          [4.4, -0.2],
          [7, 0],
        ]);
        lure.position.set(0, -0.35, 0);
        lure.rotation.set(0, wave(t, 6) * 0.5, wave(t, 3.1) * 0.13);
        place(
          fish,
          [2.36 - near * 0.32, -1.5 + wave(t, 4.2) * 0.07, 0.1],
          [0, -0.28 + wave(t, 5) * 0.05, -0.12 + near * -0.04],
          1.55,
        );
      };
    }

    if (worm && trout) {
      const fish = adopt(trout, "fish");
      adopt(worm, "still");
      groups.worm.add(leader(0.56), worm, fish);
      const body = worm.getObjectByName("body")!;
      const rest = body.rotation.clone();
      updates.worm = (t) => {
        const near = keys(t % 8.2, [
          [0, 0],
          [4, 0.6],
          [4.5, 1],
          [5, 0.1],
          [8.2, 0],
        ]);
        worm.position.set(0, -0.55, 0);
        worm.rotation.set(0, wave(t, 7) * 0.35, wave(t, 3.4) * 0.1);
        body.rotation.set(rest.x, rest.y, rest.z + wave(t, 0.9) * 0.12);
        place(
          fish,
          [-2.3 + near * 0.32, -1.85 + wave(t, 3.7) * 0.07, 0.1],
          [0, Math.PI + 0.3, 0.14],
          1.5,
        );
      };
    }

    if (board && kingfish) {
      adopt(board, "still");
      const fish = kingfish.clone();
      fish.traverse((node) => {
        if (node instanceof THREE.Mesh) node.material = materials.still;
      });
      const swing = new THREE.Group();
      swing.add(
        place(board, [0, -1.95, 0]),
        place(fish, [-0.55, -1.62, 0.16], [0, 0, 0], 1.45),
      );
      fish.scale.z *= 0.72;
      groups.board.add(swing);
      updates.board = (t) =>
        swing.rotation.set(-0.12, wave(t, 6.4) * 0.05, wave(t, 5.3) * 0.02);
    }

    if (reef && kelp) {
      adopt(reef, "still");
      adopt(kelp, "kelp");
      const strand = (i: number, at: number[], size: number) =>
        place(
          kelp.children[i % kelp.children.length].clone(),
          at,
          [0, i * 1.9, 0],
          size,
        );
      const pin = reef.getObjectByName("pin")!;
      const [ledge, left, right, starfish] = [
        "ledge",
        "left",
        "right",
        "starfish",
      ].map((name) => reef.getObjectByName(name)!);
      groups.spot.add(
        place(ledge, [0, 0.55, 0]),
        place(pin, [0.15, 0.72, 0], [0, -0.3, 0], 0.95),
        ...[
          [1, -0.75, 0.7, 0.35, 0.74],
          [0, 0.95, 0.75, 0.4, 0.8],
          [2, 0.45, 0.78, -0.55, 0.78],
          [3, -1.7, 0.95, -0.5, 0.64],
          [0, -0.25, 0.72, 0.62, 0.5],
          [1, 1.55, 0.66, 0, 0.52],
        ].map(([i, px, py, pz, size]) => strand(i, [px, py, pz], size)),
      );
      updates.spot = (t) => {
        pin.position.y = 0.72 + Math.abs(wave(t, 3.6)) * 0.07;
        pin.rotation.y = -0.3 + wave(t, 7.2) * 0.3;
      };
      groups.left.add(
        left,
        ...[
          [3, 0.5, 0, -2.4, 1.05],
          [2, 1.5, 0, -1.6, 1],
          [1, 2.4, 0, -0.9, 0.9],
          [3, -1.6, 0, -3.4, 1.4],
          [0, 3.9, 0, 0.6, 0.7],
          [1, 0.3, 0, 1.5, 0.6],
        ].map(([i, px, py, pz, size]) => strand(i, [px, py, pz], size)),
      );
      groups.right.add(
        right,
        ...[
          [2, -2.4, 0, -1.4, 1],
          [3, -0.7, 0, -2.4, 1.1],
          [1, -1.3, 0, 1.4, 0.7],
          [0, -4, 0, 0.5, 0.8],
          [3, 1.4, 0, -3.6, 1.5],
          [2, -3.4, 0, -2, 0.8],
        ].map(([i, px, py, pz, size]) => strand(i + 1, [px, py, pz], size)),
      );
      groups.starfish.add(starfish);
    }

    if (chest && cranc) {
      adopt(chest, "still");
      adopt(cranc, "still");
      groups.chest.add(
        place(chest, [0.85, 0.05, -0.2], [0, -0.22, 0], 1.35),
        place(cranc, [-1.3, 0.05, 0.4], [0, 0.2, 0], 0.88),
      );
      const box = performer(chest, "ready");
      lock.position.set(0, 0.04, 1.03);
      chest.getObjectByName("lid")!.add(lock);
      const crab = performer(cranc, "idle");
      updates.chest = (t) => {
        box.update(t);
        crab.update(t);
        // It opens for those who get this far.
        if (isChestOpen === isChestSeen) return;
        isChestOpen = isChestSeen;
        if (isChestOpen) {
          box.hold("open");
          crab.play("cheer", 3);
        } else box.play("ready");
      };
    }

    if (kingfish) {
      const source = kingfish.getObjectByProperty("isMesh", true) as THREE.Mesh;
      const fish = new THREE.InstancedMesh(source.geometry, materials.fish, 24);
      fish.frustumCulled = false;
      groups.school.add(fish);
      const random = randomFrom(11);
      const own = Array.from({ length: 24 }, () => [
        random(),
        random(),
        random(),
        random(),
      ]);
      const [matrix, turn] = [new THREE.Matrix4(), new THREE.Quaternion()];
      updates.school = (t) => {
        own.forEach(([a, b, c, d], i) => {
          // Three schools, each one at its depth.
          const school = i % 3;
          const span = half * 4 + 8;
          const start = school * 0.37 + a * 0.16 + t * (0.011 + school * 0.002);
          matrix.compose(
            new THREE.Vector3(
              span / 2 - ((start % 1) + 1 - Math.floor((start % 1) + 1)) * span,
              floor * [0.24, 0.5, 0.78][school] +
                (b - 0.5) * 2.2 +
                wave(t, 5 + d * 3, a) * 0.1,
              -5 - c * 4,
            ),
            turn.setFromEuler(new THREE.Euler(0, 0, wave(t, 6, d) * 0.06)),
            new THREE.Vector3().setScalar(0.26 + d * 0.2),
          );
          fish.setMatrixAt(i, matrix);
        });
        fish.instanceMatrix.needsUpdate = true;
      };

      // The bubbles go up in short trails, the biggest ones first.
      const drop = new THREE.IcosahedronGeometry(0.06, 0);
      drop.setAttribute(
        "color",
        new THREE.Float32BufferAttribute(
          new Array(drop.getAttribute("position").count * 3).fill(1),
          3,
        ),
      );
      const [trails, each] = [9, 5];
      const bubbles = new THREE.InstancedMesh(
        drop,
        facets("still", shared, {
          transparent: true,
          opacity: 0.5,
          emissive: "#8fd6d3",
          emissiveIntensity: 0.5,
        }),
        trails * each,
      );
      bubbles.frustumCulled = false;
      groups.bubbles.add(bubbles);
      const sources = Array.from({ length: trails }, (_, i) => [
        (i * 0.382 + random() * 0.2) % 1,
        (i + random() * 0.6) / trails,
        random(),
      ]);
      updates.bubbles = (t) => {
        for (let i = 0; i < trails * each; i++) {
          const [a, b, c] = sources[i % trails];
          const behind =
            Math.floor(i / trails) * (0.26 + ((i * 0.618) % 1) * 0.2);
          const up = b + (t * (0.34 + c * 0.16) - behind) / -floor;
          const at = new THREE.Vector3(
            (a * 2 - 1) * half * 1.05 + wave(t - behind, 2.6 + c) * 0.09,
            floor * (1 - (up - Math.floor(up))),
            -0.4 - c * 2.2,
          );
          // They hide behind the text.
          const size =
            (1.1 - Math.floor(i / trails) * 0.17) *
            (0.75 + c * 0.6) *
            isClear(at);
          matrix.compose(
            at,
            turn.setFromEuler(new THREE.Euler(0, i + t * 0.6, 0)),
            new THREE.Vector3().setScalar(size),
          );
          bubbles.setMatrixAt(i, matrix);
        }
        bubbles.instanceMatrix.needsUpdate = true;
      };
      toLayers(groups.school, WATER);
      toLayers(groups.bubbles, WATER);
    }

    for (const name of [
      "lure",
      "worm",
      "board",
      "spot",
      "chest",
      "left",
      "right",
      "starfish",
    ] as const)
      toLayers(groups[name], WATER);
    lineBelow.mesh.visible ||= !!lure;
    if (page) layout(page);
  }
  let isChestSeen = false;

  /** Puts everything where the page says. */
  function layout(next: Page) {
    page = next;
    const { boxes, width } = page;
    const { boat } = boxes;
    if (boat) unit = boat.width / stages.boat.size[0];
    const eye = (1.9 * page.height) / unit;
    shared.uEye.value = eye;
    half = width / 2 / unit;
    floor = y(page.ground);

    for (const [name, box] of Object.entries(boxes)) {
      const { size, zero } = stages[name as StageName];
      const group = groups[name as StageName];
      const height = (box.width * size[1]) / size[0];
      group.position.set(
        x(box.left + box.width * zero[0]),
        y(box.top + height * zero[1]),
        0,
      );
      group.scale.setScalar(box.width / size[0] / unit);
      hooks[name as StageName] = group.position.clone();
    }
    // Where there is room, the line passes between the spot and its text.
    const { spot } = boxes;
    const beside = spot ? spot.left + spot.width + 20 : width;
    if (spot && beside < width - 100)
      hooks.gap = new THREE.Vector3(x(beside), y(spot.top + spot.width / 3), 0);
    else delete hooks.gap;
    // Behind the glass, things look smaller and nearer to the middle.
    groups.boat.position.set(
      (groups.boat.position.x * (eye + BOAT)) / eye,
      0,
      -BOAT,
    );
    groups.chest.position.z = -1.3 * groups.chest.scale.x;
    groups.chest.position.x *= 1 - groups.chest.position.z / eye;

    // The ground is wider than the screen, for when the eye moves.
    const wide = half + 1.5;
    const water = carpet(wide, eye, 0.62, 75);
    sea.geometry.dispose();
    sea.geometry = water.geometry;
    edge.geometry.dispose();
    edge.geometry = curtain(water, [0.3, 0.62, 1.05]);

    const bottom = carpet(wide, eye, 0.55, 26, ripples);
    sand.geometry.dispose();
    sand.geometry = bottom.geometry;
    cliff.geometry.dispose();
    const thick = (page.bottom - page.ground) / unit;
    cliff.geometry = curtain(
      bottom,
      [0.3, 0.6, 1.1].map((n) => n * thick),
    );
    sand.position.y = cliff.position.y = floor;

    const size = THREE.MathUtils.clamp(half / 4.6, 0.42, 1.15);
    const side = (depth: number) => half * (1 + depth / eye);
    place(groups.left, [-side(3) + 0.5 * size, floor, -3], [0, 0.1, 0], size);
    place(
      groups.right,
      [side(3.4) - 0.7 * size, floor, -3.4],
      [0, -0.1, 0],
      size,
    );
    place(groups.starfish, [half * 0.34, floor + 0.04, -0.8], [0, 0, 0], size);
  }

  function setMood(next: Mood) {
    mood = next;
    const set = (to: THREE.Color[], from: string[]) =>
      to.forEach((color, i) => color.copy(plain(from[i])));
    set(shared.uSky.value, columns[mood].sky);
    set(shared.uSea.value, columns[mood].sea);
    set(shared.uTones.value, tones[mood].sea);
    set(shared.uSand.value, tones[mood].sand);
    shared.uNight.value = mood === "dark" ? 1 : 0;
  }

  function shine(place: "air" | "water", deep: number) {
    const [high, low, soft, light, strong, back, behind] = tones[mood][place];
    const less = 1 - deep * 0.3;
    sky.color.set(high);
    sky.groundColor.set(low);
    sky.intensity = soft * less;
    sun.color.set(light);
    sun.intensity = strong * less;
    rim.color.set(back);
    rim.intensity = behind * less;
  }

  // Now and then, something pulls at the line.
  const biteAt = (t: number) =>
    keys(t % 11, [
      [6.4, 0],
      [6.55, 1],
      [6.75, 0.2],
      [6.95, 1],
      [7.6, 1],
      [8, 0],
    ]);

  /** Moves everything to a moment, in seconds. With a view, only what can be
   *  seen from it. */
  function update(t: number, view?: Pick<View, "top" | "height">) {
    shared.uTime.value = t;
    if (view)
      for (const name of [
        ...stageNames,
        "left",
        "right",
        "starfish",
      ] as const) {
        const { y: at } = groups[name].position;
        const near = 6 * groups[name].scale.y;
        groups[name].visible =
          at - near < y(view.top) && at + near > y(view.top + view.height);
      }
    for (const [name, step] of Object.entries(updates))
      if (groups[name as GroupName].visible) step(t);

    if (lineBelow.mesh.visible) sink(t);
  }

  /** The line under the water, from one thing to the next. */
  function sink(t: number) {
    const stops = [new THREE.Vector3(rodTip.x, 0, rodTip.z)];
    for (const name of ["lure", "worm", "board", "gap"] as const)
      if (hooks[name]) stops.push(hooks[name]);
    if (hooks.chest) stops.push(lock.getWorldPosition(new THREE.Vector3()));
    lineBelow.follow(
      (i) => {
        const n = Math.min(Math.floor(i / STEPS), stops.length - 2);
        const u = Math.min(1, i / STEPS - n);
        const [a, b] = [stops[n], stops[n + 1]];
        const point = new THREE.Vector3().lerpVectors(a, b, u);
        point.x = THREE.MathUtils.lerp(a.x, b.x, u * u * (3 - 2 * u));
        // The current takes it a little, but not where it is tied.
        point.x +=
          Math.sin(point.y * 1.4 + t * 0.7) * 0.05 * Math.sin(u * Math.PI);
        return point;
      },
      { seen: isClear },
    );
  }
  /** From 0, behind some text, to 1. */
  function isClear(point: THREE.Vector3) {
    const [px, py] = [
      point.x * unit + page.width / 2,
      page.water - point.y * unit,
    ];
    const away = page.words.map(({ left, top, width, bottom }) =>
      Math.max(left - px, px - left - width, top - py, py - bottom),
    );
    return THREE.MathUtils.clamp(Math.min(24, ...away) / 24, 0, 1);
  }

  const size = new THREE.Vector2();
  function render(renderer: THREE.WebGLRenderer, view: View) {
    const { left, top, width, height } = view;
    const eye = shared.uEye.value;
    const at = [x(view.eye[0]), y(view.eye[1])];
    const near = 0.5;
    const k = near / eye;
    camera.position.set(at[0], at[1], eye);
    camera.projectionMatrix.makePerspective(
      (x(left) - at[0]) * k,
      (x(left + width) - at[0]) * k,
      (y(top) - at[1]) * k,
      (y(top + height) - at[1]) * k,
      near,
      eye + 120,
    );
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();

    renderer.getSize(size);
    shared.uPixels.value = renderer.domElement.height;
    shared.uWindow.value.set(top, height, page.water, page.bottom);
    const boat = groups.boat;
    shared.uBoat.value.set(
      boat.position.x,
      boat.position.z,
      boat.visible ? 2.3 * boat.scale.x : 0.001,
    );

    // The water first, and the air on top. The edge of the sea covers the seam.
    const lowest = page.water + WAVES * unit;
    const dry = THREE.MathUtils.clamp((lowest - top) / height, 0, 1);
    const deep = THREE.MathUtils.clamp(
      (top + height / 2 - page.water) / (page.ground - page.water),
      0,
      1,
    );
    renderer.autoClear = false;
    renderer.setScissorTest(false);
    renderer.clear();
    renderer.setScissorTest(true);
    if (dry < 1) {
      renderer.setScissor(0, 0, size.x, size.y * (1 - dry));
      shine("water", deep);
      const chest = groups.chest;
      lamp.position.set(
        chest.position.x + 0.7 * chest.scale.x,
        chest.position.y + 1.7 * chest.scale.x,
        chest.position.z + 0.8,
      );
      lamp.color.set("#ffc56e");
      lamp.intensity = isChestOpen ? 9 : 0;
      shared.uFog.value.set(-1, 17, 0.05);
      camera.layers.set(WATER);
      renderer.render(scene, camera);
    }
    if (dry > 0) {
      renderer.setScissor(0, size.y * (1 - dry), size.x, size.y * dry);
      shine("air", 0);
      lamp.position.set(boat.position.x - 1.6, 1.5, boat.position.z + 0.7);
      lamp.color.set("#ffdcae");
      lamp.intensity = mood === "dark" ? 10 : 0;
      shared.uFog.value.set(6, 78, 0);
      camera.layers.set(AIR);
      renderer.render(scene, camera);
      renderer.setScissorTest(false);
      camera.layers.set(GLASS);
      renderer.render(scene, camera);
    }
    renderer.setScissorTest(false);
  }

  /** Leaves only what goes in one of the still pictures. */
  function only(picture: StageName | PanoramaName) {
    const shown: Record<string, string[]> = {
      sea: ["coast"],
      seabed: ["left", "right", "starfish"],
    };
    for (const name of groupNames)
      groups[name].visible = (shown[picture] ?? [picture]).includes(name);
    sea.visible = picture === "sea" || picture === "boat";
    edge.visible = picture === "sea";
    sand.visible = cliff.visible = picture === "seabed";
    lineAbove.mesh.visible = picture === "boat";
    lineBelow.mesh.visible = false;
    // The water covers the hull, but it is in another picture.
    (sea.material as THREE.Material).colorWrite = picture === "sea";
  }

  return {
    add,
    layout,
    setMood,
    update,
    render,
    only,
    greet: (...args: [gesture: GestureName, times?: number, from?: number]) =>
      gobul?.play(...args),
    seeChest(isSeen: boolean) {
      isChestSeen = isSeen;
    },
  };
}
export type World = ReturnType<typeof createWorld>;
