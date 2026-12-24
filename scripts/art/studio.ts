// Runs in the browser that scripts/build-art.ts opens. The app has no 3D: each
// character is cut into flat pictures, one for each part, and every gesture
// becomes the movement of those pictures.
import * as THREE from "three";

import { cast, type Who } from "@/data/characters";
import { iconNames } from "@/data/icons";
import {
  carry,
  gestures,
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
  remo: { box: 2.2, shadow: 0.75 },
  cranc: { box: 2.5, shadow: 1.15 },
  chest: { box: 2, shadow: 0.95 },
};

// Pictures go from back to front by how near they are. These need a push.
const nearer: Record<string, number> = {
  hat: 1,
  shadow: -9,
};
// Turns too much for a single picture: one for each of these angles.
const turns: Record<string, number[]> = {
  lid: [0, -22, -44, -66, -88, -108],
};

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
  points: THREE.Vector3[];
  depth: number;
  angle?: number; // of the ones that need several pictures
  hidden: boolean; // at rest
  at: Point2[]; // where its points are in the picture, at rest
};
type Point2 = [x: number, y: number];

const project = (mesh: THREE.Mesh, points: THREE.Vector3[]) =>
  points.map((point): Point2 => {
    const p = point.clone().applyMatrix4(mesh.matrixWorld).project(camera);
    return [((p.x + 1) / 2) * full, ((1 - p.y) / 2) * full];
  });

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
async function actor(who: Who, skin?: string) {
  const object = await character(who, skins[(skin ?? "river") as "river"]);
  // Every hat moves like this block.
  const block = part("block", [0, 0, 0], [box([0.8, 0.5, 0.7])]).children[0];
  object.getObjectByName("hat")?.add(block);
  object.add(shadowOf(stands[who].shadow));
  const scene = new THREE.Scene();
  scene.add(lights(), object);
  const rig = new Rig(object);

  const flats: Flat[] = [];
  const repeated = new Map<string, number>();
  rig.rest();
  object.updateMatrixWorld(true);
  object.traverse((node) => {
    const mesh = node.children.find((child) => child instanceof THREE.Mesh);
    if (!node.name || !mesh) return;
    const times = repeated.get(node.name) ?? 0;
    repeated.set(node.name, times + 1);
    const position = mesh.geometry.getAttribute("position");
    const points = Array.from({ length: position.count }, (_, i) =>
      new THREE.Vector3().fromBufferAttribute(position, i),
    );
    const center = points
      .reduce((sum, point) => sum.add(point), new THREE.Vector3())
      .divideScalar(points.length)
      .applyMatrix4(mesh.matrixWorld);
    let shown = true;
    mesh.traverseAncestors((parent) => (shown &&= parent.visible));
    const flat = {
      name: times ? `${node.name}-${times}` : node.name,
      mesh,
      points,
      hidden: !shown,
      depth: -center.distanceTo(camera.position) + (nearer[node.name] ?? 0),
    };
    const angles = turns[node.name];
    if (!angles) return void flats.push({ ...flat, at: project(mesh, points) });
    for (const angle of angles) {
      rig.rest();
      rig.turn(node.name, angle);
      object.updateMatrixWorld(true);
      flats.push({
        ...flat,
        name: `${node.name}${angle}`,
        angle,
        hidden: angle !== 0,
        // A lid is over the rest until it opens.
        depth: flat.depth + (angle > -40 ? 1 : -1),
        at: project(mesh, points),
      });
    }
    rig.rest();
    object.updateMatrixWorld(true);
  });
  return { rig, scene, object, flats: flats.sort((a, b) => a.depth - b.depth) };
}
type Actor = Awaited<ReturnType<typeof actor>>;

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

/** Draws one mesh alone, and says where it is. */
function shoot(scene: THREE.Scene, only: THREE.Object3D): Rect {
  const hidden: THREE.Object3D[] = [];
  const kept = new Set<THREE.Object3D>();
  only.traverseAncestors((node) => {
    kept.add(node);
    if (!node.visible) hidden.push(node);
    node.visible = true;
  });
  const others: THREE.Object3D[] = [];
  scene.traverse((node) => {
    if (node instanceof THREE.Mesh && node !== only && node.visible) {
      others.push(node);
      node.visible = false;
    }
  });
  renderer.render(scene, camera);
  for (const node of others) node.visible = true;
  for (const node of hidden) node.visible = false;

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
  const { rig, scene, object, flats } = await get(who, skin);
  const stand = boxOf(who);
  const pictures: { flat: Flat; rect: Rect; image: HTMLCanvasElement }[] = [];
  for (const flat of flats) {
    if (flat.name === "hat") continue;
    rig.rest();
    if (flat.angle !== undefined)
      rig.turn(flat.name.slice(0, -String(flat.angle).length), flat.angle);
    object.updateMatrixWorld(true);
    const rect = shoot(scene, flat.mesh);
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
function fit(from: Point2[], to: Point2[]) {
  const n = from.length;
  const mean = (points: Point2[], axis: 0 | 1) =>
    points.reduce((sum, point) => sum + point[axis], 0) / n;
  const [fx, fy, tx, ty] = [
    mean(from, 0),
    mean(from, 1),
    mean(to, 0),
    mean(to, 1),
  ];
  // A little weight on not turning at all, for things as thin as a line.
  let [xx, xy, yy] = [n * 0.02, 0, n * 0.02];
  let [ax, ay, bx, by] = [xx, 0, 0, yy];
  for (let i = 0; i < n; i++) {
    const [x, y] = [from[i][0] - fx, from[i][1] - fy];
    const [u, v] = [to[i][0] - tx, to[i][1] - ty];
    xx += x * x;
    xy += x * y;
    yy += y * y;
    ax += u * x;
    ay += u * y;
    bx += v * x;
    by += v * y;
  }
  const det = xx * yy - xy * xy;
  const a = (ax * yy - ay * xy) / det;
  const c = (ay * xx - ax * xy) / det;
  const b = (bx * yy - by * xy) / det;
  const d = (by * xx - bx * xy) / det;
  return { a, b, c, d, e: tx - a * fx - c * fy, f: ty - b * fx - d * fy };
}

type Pose = number[]; // x and y in parts of the picture, a, b, c, d, and if it shows

/** What each picture does during a gesture. */
async function move(
  who: Who,
  gesture: GestureName,
  rects: Record<string, number[]>,
) {
  const { rig, object, flats } = await get(who);
  const { seconds, loop = false, pose, still } = gestures[gesture] as Gesture;
  const stand = boxOf(who);
  const count = Math.round(seconds * STEPS);
  const tracks = new Map(flats.map((flat) => [flat.name, [] as Pose[]]));

  for (let i = 0; i <= count; i++) {
    rig.rest();
    pose(rig, loop && i === count ? 0 : (i / count) * seconds);
    carry(rig, gesture);
    const body = rig.get("body")!;
    const height = Math.max(0, body.position.y);
    const shadow = rig.get("shadow")!;
    shadow.position.set(body.position.x, 0, 0);
    shadow.scale.setScalar(Math.max(0.01, 1 - height * 0.4));
    object.updateMatrixWorld(true);

    for (const flat of flats) {
      const track = tracks.get(flat.name)!;
      let shown = true;
      flat.mesh.traverseAncestors((node) => (shown &&= node.visible));
      if (flat.angle !== undefined) {
        const name = flat.name.slice(0, -String(flat.angle).length);
        const now = THREE.MathUtils.radToDeg(rig.get(name)!.rotation.x);
        const nearest = turns[name].reduce((best, angle) =>
          Math.abs(angle - now) < Math.abs(best - now) ? angle : best,
        );
        shown &&= nearest === flat.angle;
      }
      if (!shown) {
        track.push([...(track.at(-1)?.slice(0, 6) ?? [0, 0, 1, 0, 0, 1]), 0]);
        continue;
      }
      const m = fit(flat.at, project(flat.mesh, flat.points));
      // The picture turns around its corner.
      const [left, top, w, h] = rects[flat.name];
      const [px, py] = [
        left * stand.side + stand.left,
        top * stand.side + stand.top,
      ];
      const [x, y] = [m.a * px + m.c * py + m.e, m.b * px + m.d * py + m.f];
      const now = [
        ((x - px) / (w * stand.side)) * 100,
        ((y - py) / (h * stand.side)) * 100,
        m.a,
        m.b,
        m.c,
        m.d,
        1,
      ];
      // Nothing flies in from where it was the last time.
      if (track.length && track.at(-1)![6] === 0)
        track[track.length - 1] = [...now.slice(0, 6), 0];
      track.push(now);
    }
  }
  return {
    seconds,
    loop,
    still: round((still ?? 0.6 * seconds) / seconds, 3),
    parts: Object.fromEntries(
      [...tracks]
        .filter(([, track]) => track.some((one) => one[6]))
        .map(([name, track]) => [name, simplify(track, rects[name])]),
    ),
  };
}

/** Leaves out the poses that are where they would be without saying it. */
function simplify(track: Pose[], [, , w, h]: number[]) {
  // How far, in thousandths of the box, each number moves the picture.
  const scale = [w * 10, h * 10, w * 1000, w * 1000, h * 1000, h * 1000, 1e6];
  const kept = [0];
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
  reduce(0, track.length - 1);
  return kept.map((i) => [
    round(i / (track.length - 1), 4),
    ...track[i].map((n, k) => round(n, k < 2 ? 1 : 3)),
  ]);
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
    const rect = shoot(scene, hat.children[0]);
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
