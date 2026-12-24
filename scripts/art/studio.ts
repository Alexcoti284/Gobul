// Runs in the browser that scripts/build-art.ts opens. The app has no 3D: each
// character is cut into flat pictures, one for each part, and every gesture
// becomes the movement of those pictures.
import * as THREE from "three";

import { cast, type Who } from "@/data/characters";
import { iconNames } from "@/data/icons";
import {
  gestures,
  perform,
  type Gesture,
  type GestureName,
} from "@/lib/characters/gestures";
import { Rig } from "@/lib/characters/rig";

import { character } from "./cast";
import { skins } from "./characters/gobul";
import { disc } from "./face";
import { hats } from "./hats";
import { icons } from "./icons";
import { box, part, shadeCorners, triangles } from "./kit";
import {
  drawModel,
  drawPicture,
  exportModel,
  modelNames,
  pictureNames,
} from "./landing";
import { drawPlace, placeNames } from "./scenes";
import { createRenderer, lights, lookAt } from "./stage";

const PIXELS = 180; // for each unit of the models
const SIZE = 6; // units that the camera sees
const STEPS = 30; // poses for each second, before leaving out the needless ones

// The box is what the layout sees, with the ground at its bottom. The movement
// can leave it.
const stands: Record<Who, { box: number; shadow: number }> = {
  gobul: { box: 3, shadow: 1.05 },
  gavina: { box: 2.5, shadow: 0.62 },
  pop: { box: 2.5, shadow: 1.05 },
  cranc: { box: 2.8, shadow: 1.2 },
  chest: { box: 2, shadow: 0.95 },
};

// These change too much for a single picture, so they have one for each of some
// poses.
type Poses = {
  at: number[];
  set: (rig: Rig, value: number) => void;
  now: (rig: Rig) => number;
};
const eyelid = (name: string): Poses => ({
  at: [-0.4, -0.15, 0, 0.3, 0.55, 0.8, 1],
  set: (rig, closed) => rig.eyes("closed", closed),
  now: (rig) => rig.get(name)!.userData.closed,
});
const poses: Record<string, Poses> = {
  lidL: eyelid("lidL"),
  lidR: eyelid("lidR"),
  mouth: {
    at: [0, 0.3, 0.6, 1],
    set: (rig, open) => rig.mouth(open),
    now: (rig) =>
      (rig.get("mouth")!.children[0] as THREE.Mesh).morphTargetInfluences![0],
  },
  lid: {
    at: [0, -7, -20, -40, -62, -85, -108],
    set: (rig, angle) => rig.turn("lid", angle),
    now: (rig) => THREE.MathUtils.radToDeg(rig.get("lid")!.rotation.x),
  },
};
/** What a part lies on, without ever leaving it. It moves with the last one,
 *  and what they cover of the part is cut out of its picture. */
function under(name: string) {
  const eye = /^(?:lid|pupil)([LR])/.exec(name);
  if (eye) return ["body", `white${eye[1]}`];
  if (name === "pearls") return ["body", "glow"];
  return /^(white|happy|closed|mouth|lip|chin|strap|mask|bag|glow)/.test(name)
    ? ["body"]
    : [];
}
// A flat picture does not bear that the body turns much.
const YAW = 0.45;

const renderer = createRenderer(SIZE * PIXELS * 2, SIZE * PIXELS * 2);
const camera = lookAt(SIZE, [0, SIZE * 0.36, 0], { side: -20, above: 9 });
const full = SIZE * PIXELS;
const frame = canvas(full, full);

function canvas(width: number, height: number) {
  const element = document.createElement("canvas");
  [element.width, element.height] = [width, height];
  const context = element.getContext("2d", { willReadFrequently: true })!;
  context.imageSmoothingQuality = "high";
  return { element, context };
}

async function bytes(element: HTMLCanvasElement) {
  const blob = await new Promise<Blob | null>((done) => element.toBlob(done));
  return new Promise<string>((done) => {
    const reader = new FileReader();
    reader.onload = () => done((reader.result as string).split(",")[1]);
    reader.readAsDataURL(blob!);
  });
}

type Flat = {
  name: string;
  mesh: THREE.Mesh;
  pose?: number; // of the ones that need several pictures
  hidden: boolean; // at rest
  at: Point2[]; // where its points are in the picture, as it was drawn
  weights: number[]; // how much each of them counts
  matrix: THREE.Matrix4; // of the mesh, then
};
type Point2 = [x: number, y: number];

/** Where the corners of a mesh are on the screen. */
function project(mesh: THREE.Mesh, matrix = mesh.matrixWorld) {
  const { count } = mesh.geometry.getAttribute("position");
  const point = new THREE.Vector3();
  return Array.from({ length: count }, (_, i): Point2 => {
    mesh.getVertexPosition(i, point);
    point.applyMatrix4(matrix).project(camera);
    return [((point.x + 1) / 2) * full, ((1 - point.y) / 2) * full];
  });
}

/** Which corners are seen: what looks away does not say where a picture goes. */
function weigh(mesh: THREE.Mesh, points: Point2[]) {
  const side = -Math.sign(mesh.matrixWorld.determinant());
  return points.map((_, i) => {
    const [a, b, c] = points.slice(i - (i % 3), i - (i % 3) + 3);
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
    return area * side > 0 ? 1 : 0.001;
  });
}

const isShown = (mesh: THREE.Object3D) => {
  let shown = mesh.visible;
  mesh.traverseAncestors((parent) => (shown &&= parent.visible));
  return shown;
};

function shadowOf(radius: number) {
  const mesh = new THREE.Mesh(
    triangles([disc(radius, 14, 0.62).map(([x, y]) => [x, 0, -y])]).geometry(),
    new THREE.MeshBasicMaterial({
      color: "#0f2a3a",
      transparent: true,
      opacity: 0.16,
    }),
  );
  const group = new THREE.Group();
  group.name = "shadow";
  return group.add(mesh);
}

/** The character on the stage, with the list of its pictures. */
async function actor(who: Who, skin?: string): Promise<Actor> {
  const object = await character(who, skins[(skin ?? "river") as "river"]);
  // Every hat moves like this block.
  const block = part("block", [0, 0, 0], [box([0.8, 0.5, 0.7])]).children[0];
  object.getObjectByName("hat")?.add(block);
  object.add(shadowOf(stands[who].shadow));
  const scene = new THREE.Scene();
  scene.add(lights(), object);
  const rig = new Rig(object);
  rig.yaw = YAW;

  // Everything with a name and a shape is a picture, except the rim of a lid,
  // which goes with it.
  const flats: Flat[] = [];
  object.traverse((node) => {
    const mesh = node.children.find((child) => child instanceof THREE.Mesh);
    if (!node.name || !mesh || node.name.startsWith("rim")) return;
    for (const pose of poses[node.name]?.at ?? [undefined]) {
      rest(rig, node.name, pose);
      const at = project(mesh);
      flats.push({
        name: pose === undefined ? node.name : `${node.name}${pose}`,
        mesh,
        pose,
        hidden: !isShown(mesh) || !!pose,
        at,
        weights: weigh(mesh, at),
        matrix: mesh.matrixWorld.clone(),
      });
    }
  });
  const cast = { rig, scene, object, flats };
  const order = orders.get(who) ?? layers(who, cast);
  orders.set(who, order);
  const at = ({ mesh }: Flat) => order.indexOf(mesh.parent!.name);
  flats.sort((a, b) => at(a) - at(b));
  return cast;
}
const orders = new Map<Who, string[]>();

/** At rest, except for one part. */
function rest(rig: Rig, name: string, pose?: number) {
  rig.rest();
  if (pose !== undefined) poses[name].set(rig, pose);
  rig.finish();
  rig.object.updateMatrixWorld(true);
}

/** The order that needs the fewest lies: looks at who covers whom, pixel by
 *  pixel, all along what the character does. */
function layers(who: Who, { rig, scene, object, flats }: Actor) {
  const meshes = [...new Set(flats.map(({ mesh }) => mesh))];
  const size = 240;
  const target = new THREE.WebGLRenderTarget(size, size);
  /** The number of the mesh that is seen in each pixel, or 0. */
  const look = (some: THREE.Mesh[]) => {
    for (const mesh of meshes) mesh.layers.set(some.includes(mesh) ? 1 : 2);
    renderer.render(scene, camera);
    const pixels = new Uint8Array(size * size * 4);
    renderer.readRenderTargetPixels(target, 0, 0, size, size, pixels);
    return pixels;
  };
  const own = meshes.map((mesh) => mesh.material);
  meshes.forEach((mesh, i) => {
    const number = new THREE.Color((i + 1) / 255, 0, 0);
    mesh.material = new THREE.MeshBasicMaterial({ color: number });
  });
  renderer.setRenderTarget(target);
  camera.layers.set(1);

  // covers[a][b]: how many pixels of b are behind a.
  const covers = meshes.map(() => new Float64Array(meshes.length));
  for (const gesture of cast[who]) {
    const { seconds } = gestures[gesture];
    for (let t = 0; t < seconds; t += 0.16) {
      perform(rig, gesture, t);
      object.updateMatrixWorld(true);
      const shown = meshes.filter(isShown);
      const front = look(shown);
      for (const mesh of shown) {
        const b = meshes.indexOf(mesh);
        const alone = look([mesh]);
        for (let i = 0; i < alone.length; i += 4)
          if (alone[i] && front[i] !== b + 1) covers[front[i] - 1][b]++;
      }
    }
  }
  renderer.setRenderTarget(null);
  camera.layers.set(0);
  meshes.forEach((mesh, i) => {
    mesh.material = own[i];
    mesh.layers.set(0);
  });

  const names = meshes.map((mesh) => mesh.parent!.name);
  names.forEach((name, b) => {
    for (const below of under(name)) covers[names.indexOf(below)][b] = 0;
  });
  // From the back, after the shadow on the ground: whoever has the least of the
  // others behind goes next.
  covers[names.indexOf("shadow")].fill(0);
  const left = meshes.map((_, i) => i);
  const order: string[] = [];
  while (left.length) {
    const wrong = left.map((a) =>
      left.reduce(
        (sum, b) => sum + Math.max(0, covers[a][b] - covers[b][a]),
        0,
      ),
    );
    const [next] = left.splice(wrong.indexOf(Math.min(...wrong)), 1);
    order.push(names[next]);
  }
  return order;
}
type Actor = {
  rig: Rig;
  scene: THREE.Scene;
  object: THREE.Object3D;
  flats: Flat[];
};

const actors = new Map<string, Promise<Actor>>();
function get(who: Who, skin?: string) {
  const key = `${who} ${skin ?? ""}`;
  if (!actors.has(key)) actors.set(key, actor(who, skin));
  return actors.get(key)!;
}

/** Where the box is, to say everything in parts of it. */
function boxOf(who: Who) {
  const side = stands[who].box * PIXELS;
  const ground = new THREE.Vector3(0, 0, 0).project(camera);
  return {
    side,
    left: ((ground.x + 1) / 2) * full - side / 2,
    top: ((1 - ground.y) / 2) * full - side * 0.94,
  };
}

const round = (n: number, digits = 4) => Number(n.toFixed(digits));

type Rect = { x: number; y: number; w: number; h: number };

const nothing = new THREE.MeshBasicMaterial({ colorWrite: false });

/** Draws one mesh alone, and says where it is. Others can cut it out. */
function shoot(
  scene: THREE.Scene,
  only: THREE.Mesh,
  cutters: THREE.Mesh[] = [],
): Rect {
  const changed: [node: THREE.Object3D, wasVisible: boolean][] = [];
  const show = (node: THREE.Object3D, visible: boolean) => {
    changed.push([node, node.visible]);
    node.visible = visible;
  };
  scene.traverse((node) => {
    if (!(node instanceof THREE.Mesh) || node === only) return;
    const isItsRim =
      node.parent?.name.startsWith("rim") && node.parent.parent === only.parent;
    if (!cutters.includes(node) && !isItsRim) show(node, false);
  });
  for (const mesh of [only, ...cutters])
    mesh.traverseAncestors((node) => show(node, true));
  // They go first, or what is behind them would already be drawn.
  const own = cutters.map((mesh) => mesh.material);
  for (const mesh of cutters)
    Object.assign(mesh, { material: nothing, renderOrder: -1 });
  renderer.render(scene, camera);
  cutters.forEach((mesh, i) =>
    Object.assign(mesh, { material: own[i], renderOrder: 0 }),
  );
  for (const [node, visible] of changed.reverse()) node.visible = visible;

  frame.context.clearRect(0, 0, full, full);
  frame.context.drawImage(renderer.domElement, 0, 0, full, full);
  const { data } = frame.context.getImageData(0, 0, full, full);
  let [left, top, right, bottom] = [full, full, 0, 0];
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] < 6) continue;
    const [x, y] = [((i - 3) / 4) % full, Math.floor((i - 3) / 4 / full)];
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
  }
  return { x: left - 2, y: top - 2, w: right - left + 5, h: bottom - top + 5 };
}

/** All the pictures of a character on one sheet. */
async function cut(who: Who, skin?: string) {
  const { rig, scene, flats } = await get(who, skin);
  const stand = boxOf(who);
  const pictures: { flat: Flat; rect: Rect; image: HTMLCanvasElement }[] = [];
  for (const flat of flats) {
    const { name } = flat.mesh.parent!;
    if (name === "hat") continue;
    rest(rig, name, flat.pose);
    const rect = shoot(
      scene,
      flat.mesh,
      under(name).map((below) => rig.get(below)!.children[0] as THREE.Mesh),
    );
    const { element, context } = canvas(rect.w, rect.h);
    context.drawImage(frame.element, -rect.x, -rect.y);
    pictures.push({ flat, rect, image: element });
  }
  // On shelves, the tallest first.
  const width = 640;
  const spots = new Map<string, Point2>();
  let [x, y, tall] = [0, 0, 0];
  for (const { flat, rect } of [...pictures].sort(
    (a, b) => b.rect.h - a.rect.h,
  )) {
    if (x + rect.w > width) [x, y, tall] = [0, y + tall, 0];
    spots.set(flat.name, [x, y]);
    x += rect.w;
    tall = Math.max(tall, rect.h);
  }
  const height = y + tall;
  const { element, context } = canvas(width, height);
  for (const { flat, image } of pictures)
    context.drawImage(image, ...spots.get(flat.name)!);

  const place = (rect: Rect) => [
    round((rect.x - stand.left) / stand.side),
    round((rect.y - stand.top) / stand.side),
    round(rect.w / stand.side),
    round(rect.h / stand.side),
  ];
  return {
    png: await bytes(element),
    parts: flats.map((flat) => {
      const picture = pictures.find((one) => one.flat === flat);
      if (!picture) return { name: flat.name, hidden: flat.hidden };
      const { rect } = picture;
      const [sx, sy] = spots.get(flat.name)!;
      return {
        name: flat.name,
        hidden: flat.hidden,
        at: place(rect),
        // In the way that CSS wants them: size and position of the background.
        sheet: [
          round((width / rect.w) * 100, 2),
          round((height / rect.h) * 100, 2),
          round((sx / Math.max(1, width - rect.w)) * 100, 3),
          round((sy / Math.max(1, height - rect.h)) * 100, 3),
        ],
      };
    }),
  };
}

/** The matrix that takes the points at rest nearest to where they are now. */
function fit({ at: from, weights }: Flat, to: Point2[]) {
  const n = weights.reduce((sum, one) => sum + one);
  const mean = (points: Point2[], axis: 0 | 1) =>
    points.reduce((sum, point, i) => sum + point[axis] * weights[i], 0) / n;
  const [fx, fy, tx, ty] = [
    mean(from, 0),
    mean(from, 1),
    mean(to, 0),
    mean(to, 1),
  ];
  // A little weight on not turning at all, for things as thin as a line.
  let [xx, xy, yy] = [n * 0.02, 0, n * 0.02];
  let [ax, ay, bx, by] = [xx, 0, 0, yy];
  weights.forEach((weight, i) => {
    const [x, y] = [from[i][0] - fx, from[i][1] - fy];
    const [u, v] = [(to[i][0] - tx) * weight, (to[i][1] - ty) * weight];
    xx += x * x * weight;
    xy += x * y * weight;
    yy += y * y * weight;
    ax += u * x;
    ay += u * y;
    bx += v * x;
    by += v * y;
  });
  const det = xx * yy - xy * xy;
  const a = (ax * yy - ay * xy) / det;
  const c = (ay * xx - ax * xy) / det;
  const b = (bx * yy - by * xy) / det;
  const d = (by * xx - bx * xy) / det;
  return { a, b, c, d, e: tx - a * fx - c * fy, f: ty - b * fx - d * fy };
}

/** Where a picture goes: with what it lies on, plus what it does by its own. */
function follow(flat: Flat, flats: Flat[]): ReturnType<typeof fit> {
  const { mesh, pose } = flat;
  const below = under(mesh.parent!.name).at(-1);
  const base = flats.find(({ name }) => name === below);
  if (!base) return fit(flat, project(mesh));
  const first = follow(base, flats);
  // A lid turns, but there are pictures of it all the way down.
  if (pose !== undefined && below !== "body") return first;
  const still = base.matrix
    .clone()
    .multiply(base.mesh.matrixWorld.clone().invert())
    .multiply(mesh.matrixWorld);
  const own = fit(flat, project(mesh, still));
  return {
    a: first.a * own.a + first.c * own.b,
    b: first.b * own.a + first.d * own.b,
    c: first.a * own.c + first.c * own.d,
    d: first.b * own.c + first.d * own.d,
    e: first.a * own.e + first.c * own.f + first.e,
    f: first.b * own.e + first.d * own.f + first.f,
  };
}

type Pose = number[]; // x and y in parts of the picture, a, b, c and d
type Track = { poses: Pose[]; shown: boolean[] };

/** What each picture does during a gesture. */
async function move(
  who: Who,
  gesture: GestureName,
  rects: Record<string, number[]>,
) {
  const { rig, object, flats } = await get(who);
  const { seconds, loop = false, still } = gestures[gesture] as Gesture;
  const stand = boxOf(who);
  const count = Math.round(seconds * STEPS);
  const tracks = flats.map((): Track => ({ poses: [], shown: [] }));

  for (let i = 0; i <= count; i++) {
    perform(rig, gesture, loop && i === count ? 0 : (i / count) * seconds);
    const body = rig.get("body")!;
    const height = Math.max(0, body.position.y);
    const shadow = rig.get("shadow")!;
    shadow.position.set(body.position.x, 0, 0);
    shadow.scale.setScalar(Math.max(0.01, 1 - height * 0.4));
    object.updateMatrixWorld(true);

    flats.forEach((flat, k) => {
      const { name, mesh, pose } = flat;
      const track = tracks[k];
      let shown = isShown(mesh);
      if (shown && pose !== undefined) {
        const { now, at: all } = poses[mesh.parent!.name];
        const away = all.map((one) => Math.abs(one - now(rig)));
        shown = all[away.indexOf(Math.min(...away))] === pose;
      }
      track.shown.push(shown);
      // What goes away stays where it was.
      if (!isShown(mesh) && i) return void track.poses.push(track.poses[i - 1]);

      const m = follow(flat, flats);
      // The picture turns around its corner.
      const [left, top, w, h] = rects[name];
      const [px, py] = [
        left * stand.side + stand.left,
        top * stand.side + stand.top,
      ];
      const [x, y] = [m.a * px + m.c * py + m.e, m.b * px + m.d * py + m.f];
      track.poses.push([
        ((x - px) / (w * stand.side)) * 100,
        ((y - py) / (h * stand.side)) * 100,
        m.a,
        m.b,
        m.c,
        m.d,
      ]);
    });
  }
  return {
    seconds,
    loop,
    still: round((still ?? 0.6 * seconds) / seconds, 3),
    parts: Object.fromEntries(
      flats
        .map(({ name }, k) => [name, simplify(tracks[k], rects[name])] as const)
        .filter(([, track]) => track.length),
    ),
  };
}

/** Leaves out the poses that are where they would be without saying it. What
 *  comes or goes does it at once, with two poses at the same moment. */
function simplify({ poses: track, shown }: Track, [, , w, h]: number[]) {
  const last = track.length - 1;
  // How far, in thousandths of the box, each number moves the picture.
  const scale = [w * 10, h * 10, w * 1000, w * 1000, h * 1000, h * 1000];
  let kept: number[] = [];
  const reduce = (from: number, to: number) => {
    let [worst, at] = [0, -1];
    for (let i = from + 1; i < to; i++) {
      const u = (i - from) / (to - from);
      const error = Math.max(
        ...track[i].map(
          (n, k) =>
            Math.abs(
              n - (track[from][k] + (track[to][k] - track[from][k]) * u),
            ) * scale[k],
        ),
      );
      if (error > worst) [worst, at] = [error, i];
    }
    if (worst > 2.5) {
      reduce(from, at);
      reduce(at, to);
    } else kept.push(to);
  };
  const said: number[][] = [];
  const say = (i: number, opacity: number, at = i) =>
    said.push([
      round(at / last, 4),
      ...track[i].map((n, k) => round(n, k < 2 ? 1 : 3)),
      opacity,
    ]);
  for (let from = 0; from <= last; from++) {
    if (!shown[from] || shown[from - 1]) continue;
    let to = from;
    while (to < last && shown[to]) to++;
    if (from) {
      if (!said.length) say(from, 0, 0);
      say(from, 0);
    }
    kept = [from];
    if (to > from) reduce(from, to);
    for (const i of kept) say(i, 1);
    if (shown[to]) continue;
    say(to, 0);
    if (to < last && !shown.includes(true, to)) say(to, 0, last);
  }
  return said;
}

/** The hats, each one alone in a picture of the same size. */
async function cutHats() {
  const { rig, scene, object } = await get("gobul");
  rig.rest();
  const node = rig.get("hat")!;
  const shots = Object.entries(hats).map(([name, shapes]) => {
    const hat = part(name, [0, 0, 0], shapes());
    node.add(hat);
    object.updateMatrixWorld(true);
    const rect = shoot(scene, hat.children[0] as THREE.Mesh);
    const { element, context } = canvas(full, full);
    context.drawImage(frame.element, 0, 0);
    node.remove(hat);
    return { name, rect, image: element };
  });
  const [x, y] = [
    Math.min(...shots.map(({ rect }) => rect.x)),
    Math.min(...shots.map(({ rect }) => rect.y)),
  ];
  const w = Math.max(...shots.map(({ rect }) => rect.x + rect.w)) - x;
  const h = Math.max(...shots.map(({ rect }) => rect.y + rect.h)) - y;
  const stand = boxOf("gobul");
  return {
    at: [
      round((x - stand.left) / stand.side),
      round((y - stand.top) / stand.side),
      round(w / stand.side),
      round(h / stand.side),
    ],
    pictures: await Promise.all(
      shots.map(async ({ name, image }) => {
        const { element, context } = canvas(w, h);
        context.drawImage(image, -x, -y);
        return { name, png: await bytes(element) };
      }),
    ),
  };
}

/** All the icons on one sheet, in rows of eight. */
async function drawIcons(size: number) {
  const { element, context } = canvas(
    size * 8,
    size * Math.ceil(iconNames.length / 8),
  );
  for (const [i, name] of iconNames.entries()) {
    const object = shadeCorners(part(name, [0, 0, 0], await icons[name]()), {
      ground: false,
    });
    const bounds = new THREE.Box3().setFromObject(object);
    const { x, y } = bounds.getSize(new THREE.Vector3());
    const at = bounds.getCenter(new THREE.Vector3()).toArray();
    const scene = new THREE.Scene();
    scene.add(lights(), object);
    renderer.render(
      scene,
      lookAt(Math.max(x * 1.08, y * 1.08, 1.9) * 1.14, at, {
        side: -26,
        above: 16,
      }),
    );
    context.drawImage(
      renderer.domElement,
      (i % 8) * size,
      Math.floor(i / 8) * size,
      size,
      size,
    );
  }
  return bytes(element);
}

/** One thing alone, for the wardrobe and the big pictures. */
async function drawAlone(
  kind: "hat" | "skin" | "icon",
  name: string,
  size: number,
) {
  let object: THREE.Object3D;
  let camera: THREE.Camera;
  if (kind === "skin") {
    object = await character("gobul", skins[name as "river"]);
    camera = lookAt(3.7, [0.02, 0.98, 0], { side: -20, above: 9 });
  } else {
    const shapes =
      kind === "hat" ? hats[name as "felt"]() : await icons[name as "streak"]();
    object = shadeCorners(part(name, [0, 0, 0], shapes), { ground: false });
    const bounds = new THREE.Box3().setFromObject(object);
    const { x, y } = bounds.getSize(new THREE.Vector3());
    const at = bounds.getCenter(new THREE.Vector3()).toArray();
    camera = lookAt(Math.max(x, y) * 1.24, at, { side: -24, above: 14 });
  }
  const scene = new THREE.Scene();
  scene.add(lights(), object);
  const rig = new Rig(object);
  rig.rest();
  renderer.render(scene, camera);
  const { element, context } = canvas(size, size);
  context.drawImage(renderer.domElement, 0, 0, size, size);
  return bytes(element);
}

const drawScene = async (name: string, mood: "light" | "dark") =>
  bytes(await drawPlace(name, mood, 2400, 560));

const studio = {
  drawIcons,
  drawAlone,
  drawScene,
  drawModel: async (...args: Parameters<typeof drawModel>) =>
    bytes(await drawModel(...args)),
  drawPicture: async (...args: Parameters<typeof drawPicture>) =>
    bytes(await drawPicture(...args)),
  exportModel,
  models: modelNames,
  pictures: pictureNames,
  places: placeNames,
  hats: Object.keys(hats),
  cast,
  skins: Object.keys(skins),
  cut,
  cutHats,
  move,
};
export type Studio = typeof studio;
declare global {
  interface Window {
    studio: Studio;
  }
}
window.studio = studio;
