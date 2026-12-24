// The 3D scene of the landing: a boat on the sea, and what its line meets on the
// way to the bottom. The screen is like the glass of an aquarium: what touches
// it moves exactly as the text does, and the rest is behind. The same code draws
// the live scene and the still pictures (scripts/art/landing.ts).
import * as THREE from "three";

import { createMaterials, type Models, type Stage } from "./actors";
import {
  columns,
  EYE,
  layers,
  stages,
  type Mood,
  type PanoramaName,
  type StageName,
} from "./layout";
import { carpet, curtain, halos, ripples, thread } from "./meshes";
import { edgeShader, LIGHTS, sandShader, seaShader } from "./shaders";
import { createSpace, type Page } from "./space";
import { createSparks } from "./sparks";
import { createStops, stopGroups } from "./stops";
import { createSurface, surfaceGroups } from "./surface";
import { createSwimmers } from "./swimmers";

/** The part of the page to draw, and the point it is looked at from. */
export type View = {
  left: number;
  top: number;
  width: number;
  height: number;
  eye: [x: number, y: number];
  finger?: { x: number; y: number };
};

const [AIR, WATER, GLASS] = [1, 2, 3];
const WAVES = 0.13; // how high they can be
const STEPS = 40; // of the line from one thing to the next
/** What is behind the glass, and how far. */
const behind: Partial<Record<StageName, number>> = {
  boat: 1.15,
  cape: 12,
  chest: 1.3,
};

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
    water: ["#e2f3ee", "#6f95a0", 2.2, "#fff0d2", 1.7, "#bdeaea", 1],
  },
  dark: {
    sea: ["#17394c", "#47798c", "#123745", "#3f8490", "#4f8b99"],
    sand: ["#2d3a46", "#77797a"],
    air: ["#86abc9", "#2b3b54", 1.15, "#bcd5ee", 1, "#a8d5ec", 0.9],
    water: ["#a3c6d4", "#3a5866", 1.7, "#d9e6e6", 1, "#8ccad6", 0.8],
  },
};

function toLayers(object: THREE.Object3D, ...layers: number[]) {
  object.traverse((node) => {
    node.layers.disableAll();
    for (const layer of layers) node.layers.enable(layer);
  });
  return object;
}

// ---- The scene --------------------------------------------------------------

export function createWorld() {
  const colors = (count: number) =>
    Array.from({ length: count }, () => new THREE.Color());
  const shared = {
    uTime: { value: 0 },
    uEye: { value: EYE },
    uPixels: { value: 1 },
    uSharp: { value: 1 },
    uNight: { value: 0 },
    uWindow: { value: new THREE.Vector4() },
    uFog: { value: new THREE.Vector3() },
    uSky: { value: colors(2) },
    uSea: { value: colors(4) },
    uTones: { value: colors(5) },
    uSand: { value: colors(2) },
    uSoil: { value: colors(layers.length + 1) },
    uBoat: { value: new THREE.Vector3() },
    uTorch: { value: new THREE.Vector4() },
    uShine: { value: colors(LIGHTS) },
    uLights: {
      value: Array.from({ length: LIGHTS }, () => new THREE.Vector4()),
    },
  };

  const scene = new THREE.Scene();
  const camera = new THREE.Camera();
  const sky = new THREE.HemisphereLight();
  const sun = new THREE.DirectionalLight();
  const rim = new THREE.DirectionalLight();
  // The one of the boat or, under the water, the one that follows the finger.
  const lamp = new THREE.PointLight("#ffffff", 0, 9, 1.3);
  const gold = new THREE.PointLight("#ffc56e", 0, 9, 1.3); // in the chest
  sun.position.set(-3, 4.2, 6);
  rim.position.set(3.5, 3.2, -4);
  for (const light of [sky, sun, rim, lamp, gold]) light.layers.enableAll();
  scene.add(sky, sun, rim, lamp, gold);

  const groupNames = [...surfaceGroups, ...stopGroups, "swimmers"] as const;
  type GroupName = (typeof groupNames)[number];
  const groups = Object.fromEntries(
    groupNames.map((name) => [name, new THREE.Group()]),
  ) as Record<GroupName, THREE.Group>;
  scene.add(...Object.values(groups));

  const paint = (
    shader: { vertexShader: string; fragmentShader: string },
    options: THREE.ShaderMaterialParameters = {},
  ) => {
    const mesh = new THREE.Mesh(
      new THREE.BufferGeometry(),
      new THREE.ShaderMaterial({
        ...shader,
        uniforms: shared,
        side: THREE.DoubleSide,
        ...options,
      }),
    );
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
  };
  const sea = paint(seaShader);
  const edge = paint(edgeShader, { transparent: true });
  const sand = paint(sandShader);
  const cut = paint(sandShader, { defines: { CUT: "" } });
  toLayers(sea, AIR, WATER);
  toLayers(edge, GLASS);
  toLayers(sand, WATER);
  toLayers(cut, WATER);

  const space = createSpace();
  const materials = createMaterials(shared);
  const stage: Stage<GroupName> = { space, shared, materials, groups };
  const surface = createSurface(stage);
  const stops = createStops(stage);
  const swimmers = createSwimmers(stage);
  const sparks = createSparks(space, shared);
  const line = thread(STEPS * 5 + 1);
  const torch = halos(1);
  line.mesh.visible = false;
  for (const mesh of [...surface.meshes, sparks.sky]) toLayers(mesh, AIR);
  for (const mesh of [line.mesh, torch.mesh, sparks.sea]) toLayers(mesh, WATER);
  scene.add(...surface.meshes, line.mesh, torch.mesh, sparks.sky, sparks.sea);

  let mood: Mood = "light";
  /** Where the line passes. The gap is next to the spot. */
  const hooks: Partial<Record<StageName | "gap", THREE.Vector3>> = {};
  const { page } = space;

  /** Puts together the models that have arrived. */
  function add(models: Models) {
    surface.add(models);
    stops.add(models);
    if (models.shoal) swimmers.add(models.shoal);
    toLayers(groups.boat, AIR, WATER);
    for (const name of ["cape", "coast", "gulls"] as const)
      toLayers(groups[name], AIR);
    for (const name of [...stopGroups, "swimmers"] as const)
      toLayers(groups[name], WATER);
    line.mesh.visible ||= !!models.lure;
    if (page.width) layout(page);
  }

  /** Puts everything where the page says. */
  function layout(next: Page) {
    Object.assign(page, next);
    const { boxes, width } = page;
    if (boxes.boat) space.unit = boxes.boat.width / stages.boat.size[0];
    const { unit, x, y } = space;
    const half = (space.half = width / 2 / unit);
    const floor = (space.floor = y(page.ground));

    for (const [key, box] of Object.entries(boxes)) {
      const name = key as StageName;
      const { size, zero } = stages[name];
      const height = (box.width * size[1]) / size[0];
      const [px, py] = [
        x(box.left + box.width * zero[0]),
        y(box.top + height * zero[1]),
      ];
      hooks[name] = new THREE.Vector3(px, py, 0);
      // Behind the glass things look smaller and nearer to the middle, so they
      // go a bit farther from it. All of them show the face of their picture.
      const scale = box.width / size[0] / unit;
      const z = -(behind[name] ?? 0) * (name === "chest" ? scale : 1);
      const far = (EYE - z) / EYE;
      const isAfloat = name === "boat" || name === "cape";
      groups[name].position.set(px * far, isAfloat ? 0 : py, z);
      groups[name].rotation.y = -Math.atan(px / EYE);
      groups[name].scale.setScalar(scale);
    }
    // Where there is room, the line passes between the spot and its text.
    const { spot } = boxes;
    const beside = spot ? spot.left + spot.width + 20 : width;
    if (spot && beside < width - 100)
      hooks.gap = new THREE.Vector3(x(beside), y(spot.top + spot.width / 3), 0);
    else delete hooks.gap;

    // As wide as in the pictures, so that their facets are the same.
    const wide = Math.max(half, 7.8) + 1.5;
    const water = carpet(wide, 0.62, 75);
    const bottom = carpet(wide, 0.55, 26, ripples);
    const thick = Math.max(layers[4] + 0.4, (page.bottom - page.ground) / unit);
    for (const [mesh, geometry] of [
      [sea, water.geometry],
      [edge, curtain(water, [0.3, 0.62, 1.05])],
      [sand, bottom.geometry],
      [cut, curtain(bottom, [...layers, thick * 1.3])],
    ] as const) {
      mesh.geometry.dispose();
      mesh.geometry = geometry;
    }
    sand.position.y = cut.position.y = floor;

    const size = THREE.MathUtils.clamp(half / 4.6, 0.5, 1.15);
    const side = (depth: number) => half * (1 + depth / EYE);
    groups.left.position.set(-side(3) + 0.7 * size, floor, -3);
    groups.right.position.set(side(3.4) - 0.9 * size, floor, -3.4);
    groups.floor.position.set(0, floor, 0);
    groups.left.scale.setScalar(size);
    groups.right.scale.setScalar(size);
  }

  function setMood(next: Mood) {
    mood = next;
    space.isNight = mood === "dark";
    const set = (to: THREE.Color[], from: string[]) =>
      to.forEach((color, i) => color.copy(plain(from[i])));
    set(shared.uSky.value, columns[mood].sky);
    set(shared.uSea.value, columns[mood].sea);
    set(shared.uSoil.value, columns[mood].soil);
    set(shared.uTones.value, tones[mood].sea);
    set(shared.uSand.value, tones[mood].sand);
    shared.uNight.value = space.isNight ? 1 : 0;
  }

  function shine(place: "air" | "water", deep: number) {
    const [high, low, soft, light, strong, back, rear] = tones[mood][place];
    const less = 1 - deep * 0.3;
    sky.color.set(high);
    sky.groundColor.set(low);
    sky.intensity = soft * less;
    sun.color.set(light);
    sun.intensity = strong * less;
    rim.color.set(back);
    rim.intensity = rear * less;
  }

  let last: number | undefined;
  /** What does not go in the picture that is being drawn. */
  let hidden: readonly string[] | undefined;
  /** Moves everything to a moment, in seconds, for somebody who looks from the
   *  view. The first time, everything is already where it would be. */
  function update(t: number, view: View) {
    const lapse = last === undefined ? 0 : Math.min(0.05, t - last);
    last = t;
    shared.uTime.value = t;
    space.eye.set(space.x(view.eye[0]), space.y(view.eye[1]), EYE);
    space.feel(view.finger, lapse);
    // Only what can be seen moves.
    const [top, bottom] = [view.top, view.top + view.height].map(space.y);
    for (const name of groupNames) {
      const { position, scale } = groups[name];
      const isNear =
        name === "swimmers"
          ? bottom < 0
          : position.y - 5 * scale.y < top && position.y + 7 * scale.y > bottom;
      groups[name].visible = isNear && !hidden?.includes(name);
    }
    surface.update(t, lapse);
    stops.update(t, lapse);
    if (hidden) return;
    swimmers.update(t, lapse);
    sparks.update(t, lapse, view);
    if (line.mesh.visible) sink(t);
    light(t, lapse, view);
  }

  /** The line under the water, from one thing to the next. */
  const path: THREE.Vector3[] = [];
  function sink(t: number) {
    path.length = 0;
    path.push(new THREE.Vector3(surface.rodTip.x, 0, surface.rodTip.z));
    for (const name of ["lure", "worm", "board", "gap"] as const)
      if (hooks[name]) path.push(hooks[name]);
    if (hooks.chest)
      path.push(stops.lock.getWorldPosition(new THREE.Vector3()));
    line.follow(
      (i) => {
        const n = Math.min(Math.floor(i / STEPS), path.length - 2);
        return along(n, Math.min(1, i / STEPS - n), t);
      },
      { seen: space.isClear },
    );
  }
  function along(n: number, u: number, t: number) {
    const [a, b] = [path[n], path[n + 1]];
    const point = new THREE.Vector3().lerpVectors(a, b, u);
    point.x = THREE.MathUtils.lerp(a.x, b.x, u * u * (3 - 2 * u));
    // The current takes it a little, but not where it is tied. What hangs from
    // it stays in front.
    point.x += Math.sin(point.y * 1.4 + t * 0.7) * 0.05 * Math.sin(u * Math.PI);
    point.z -= 0.45 * Math.min(1, u * 12, (1 - u) * 12);
    return point;
  }

  // At night there is a light in the water. It goes down by the line until a
  // finger calls it.
  const glow = { at: new THREE.Vector3(), power: 0 };
  const goal = new THREE.Vector3();
  function light(t: number, lapse: number, view: View) {
    const { finger, eye } = space;
    const middle = Math.max(
      space.y(view.top + view.height / 2),
      space.floor + 0.8,
    );
    const isCalled = finger.here > 0 && finger.at.y < 0;
    if (isCalled) goal.set(finger.at.x, finger.at.y, 0.9);
    else {
      const n = path.findIndex((point, i) => i && point.y < middle);
      if (n > 0) {
        const [a, b] = [path[n - 1], path[n]];
        goal.copy(along(n - 1, (a.y - middle) / (a.y - b.y || 1), t));
      } else goal.set(0, middle, 0);
      goal.z = 0.7;
    }
    glow.at.lerp(goal, lapse ? Math.min(1, lapse * (isCalled ? 9 : 2.5)) : 1);
    const power = space.isNight
      ? isCalled
        ? 0.6 + finger.heat * 0.4
        : 0.42
      : 0;
    glow.power += (power - glow.power) * (lapse ? Math.min(1, lapse * 4) : 1);
    torch.mesh.visible = glow.power > 0.01;
    // Its halo is behind what it lights.
    goal.set(
      eye.x + ((glow.at.x - eye.x) * (EYE + 3)) / EYE,
      eye.y + ((glow.at.y - eye.y) * (EYE + 3)) / EYE,
      -3,
    );
    torch.shine(0, goal, 2.9, "#9fe9dd", glow.power * 0.3);
    shared.uTorch.value.set(
      glow.at.x,
      glow.at.y - space.floor,
      glow.at.z - 0.6,
      glow.power,
    );
  }

  const size = new THREE.Vector2();
  function render(renderer: THREE.WebGLRenderer, view: View) {
    const { left, top, width, height } = view;
    const { x, y, unit, eye } = space;
    const near = 0.5;
    const k = near / EYE;
    camera.position.copy(eye);
    camera.projectionMatrix.makePerspective(
      (x(left) - eye.x) * k,
      (x(left + width) - eye.x) * k,
      (y(top) - eye.y) * k,
      (y(top + height) - eye.y) * k,
      near,
      EYE + 120,
    );
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();

    renderer.getSize(size);
    shared.uPixels.value = renderer.domElement.height;
    shared.uSharp.value = (renderer.domElement.height / height) * unit;
    shared.uWindow.value.set(top, height, page.water, page.ground);
    const { boat, chest } = groups;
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
      lamp.position.copy(glow.at);
      lamp.position.z += 0.9;
      lamp.color.set("#c4fbee");
      lamp.intensity = glow.power * 11;
      gold.position.set(
        chest.position.x + 0.9 * chest.scale.x,
        chest.position.y + 2 * chest.scale.x,
        chest.position.z + 1.3,
      );
      gold.intensity = stops.isChestOpen && chest.visible ? 6 : 0;
      shared.uFog.value.set(-1, 17, 0.05);
      camera.layers.set(WATER);
      renderer.render(scene, camera);
    }
    if (dry > 0) {
      renderer.setScissor(0, size.y * (1 - dry), size.x, size.y * dry);
      shine("air", 0);
      lamp.position.copy(surface.lantern);
      lamp.position.z += 0.4;
      lamp.color.set("#ffd6a0");
      lamp.intensity =
        space.isNight && boat.visible
          ? 5.5 + space.touch(surface.lantern, 1.4) * 4
          : 0;
      gold.intensity = 0;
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
      sea: ["coast", "gulls"],
      seabed: ["left", "right", "floor"],
    };
    hidden = groupNames.filter(
      (name) => !(shown[picture] ?? [picture]).includes(name),
    );
    const isAfloat = picture === "boat" || picture === "cape";
    sea.visible = picture === "sea" || isAfloat;
    edge.visible = picture === "sea";
    sand.visible = cut.visible = picture === "seabed";
    surface.line.mesh.visible = picture === "boat";
    for (const mesh of [
      line.mesh,
      surface.rays.mesh,
      torch.mesh,
      sparks.sky,
      sparks.sea,
    ])
      mesh.visible = false;
    // The water covers the hull, but it is in another picture.
    (sea.material as THREE.Material).colorWrite = picture === "sea";
  }

  return {
    /** Pixels of a unit against the glass. */
    get unit() {
      return space.unit;
    },
    add,
    layout,
    setMood,
    update,
    render,
    only,
    greet: surface.greet,
    shake: surface.shake,
    seeChest: stops.seeChest,
  };
}
export type World = ReturnType<typeof createWorld>;
