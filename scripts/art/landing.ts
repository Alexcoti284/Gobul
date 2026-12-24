// The models of the landing: the ones that travel to the browser as GLB files,
// and the still pictures drawn with them.
import * as THREE from "three";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";

import {
  panoramas,
  stages,
  type Mood,
  type PanoramaName,
  type StageName,
} from "@/lib/landing/layout";
import { createWorld, type ModelName, type Page } from "@/lib/landing/world";
import { markerRows } from "@/lib/measure/reference";

import { shadeBody } from "./cast";
import { cranc } from "./characters/cranc";
import { gobul } from "./characters/gobul";
import { disc, heart } from "./face";
import { hats } from "./hats";
import { colors as c, lighthouse, pin, placed, tackle } from "./icons";
import { box, mix, part, shadeCorners, slab, tower, tube } from "./kit";
import {
  kingfishModel,
  lureModel,
  rodModel,
  troutModel,
  wormModel,
} from "./models";
import { boat, chest, float, kelp, rock, starfish } from "./props";
import { cloud, hill, pine } from "./scenes";
import { createRenderer, lights, lookAt } from "./stage";

const lantern = () => [
  tube(
    [
      [0, 0, 0],
      [0, 1.02, 0],
      [0.16, 1.1, 0],
      [0.16, 0.98, 0],
    ],
    [0.032, 0.028, 0.02, 0.012],
    6,
    c.woodDark,
  ),
  box([0.2, 0.05, 0.2], c.navy, 0.015).move(0.16, 0.94, 0),
  box([0.2, 0.05, 0.2], c.navy, 0.015).move(0.16, 0.7, 0),
];

/** A plank that hangs from the line, with the marker of the app and the size of
 *  the fish that lies on it. */
function board() {
  const [w, h] = [4.5, 2.3];
  const planks = [0, 1, 2, 3].map((i) =>
    box(
      [w, h / 4 - 0.03, 0.12],
      mix(c.wood, "#cda87c", (i * 0.37) % 1),
      0.025,
    ).move(0, -h / 2 + (i * h) / 4 + 0.015, 0),
  );
  const battens = [-1.75, 1.75].map((x) =>
    box([0.2, h * 0.94, 0.1], c.woodDark, 0.02).move(x, -h * 0.47, -0.1),
  );
  const wide = 0.86;
  const cell = wide / 6;
  const paper = [
    slab(
      [
        [-0.55, -0.55],
        [0.55, -0.55],
        [0.55, 0.55],
        [-0.55, 0.55],
      ],
      0.03,
      "#f7f7f0",
    ).move(0, 0, 0.075),
    slab(
      [
        [-wide / 2, -wide / 2],
        [wide / 2, -wide / 2],
        [wide / 2, wide / 2],
        [-wide / 2, wide / 2],
      ],
      0.01,
      "#1b2a33",
    ).move(0, 0, 0.097),
    ...markerRows.flatMap((row, y) =>
      [...row].flatMap((bit, x) =>
        bit === "1"
          ? [
              slab(
                [
                  [0, 0],
                  [cell, 0],
                  [cell, cell],
                  [0, cell],
                ],
                0.01,
                "#f7f7f0",
              ).move(
                -wide / 2 + (x + 1) * cell,
                wide / 2 - (y + 2) * cell,
                0.105,
              ),
            ]
          : [],
      ),
    ),
  ].map((shape) => shape.turn(0, 0, -4).move(1.6, -0.48, 0));
  const [from, to, at] = [-2, 0.9, -0.42];
  const size = [
    box([to - from, 0.035, 0.03], "#f7f7f0", 0.005).move(
      (from + to) / 2,
      at,
      0.075,
    ),
    ...[from, to].map((x) =>
      slab(disc(0.085, 8, 1, 0.5), 0.06, c.coral).move(x, at + 0.018, 0.09),
    ),
  ];
  const nails = [-1, 1].map((side) =>
    slab(disc(0.05, 6), 0.05, c.steelDark).move(
      side * 1.75,
      h / 2 - 0.16,
      0.08,
    ),
  );
  const ropes = [-1, 1].map((side) =>
    tube(
      [
        [0, h / 2 + 0.86, 0],
        [side * 1.75, h / 2 - 0.14, 0.02],
      ],
      [0.022],
      5,
      "#e9e2cd",
    ),
  );
  return [...planks, ...battens, ...paper, ...size, ...nails, ...ropes];
}

const hook = () =>
  tube(
    [
      [0, 0, 0],
      [0, -0.86, 0],
      [0.06, -1.1, 0],
      [0.26, -1.22, 0],
      [0.46, -1.1, 0],
      [0.5, -0.82, 0],
    ],
    [0.034, 0.034, 0.034, 0.034, 0.03, 0.006],
    6,
    "#aebdc4",
  );

const stone = ["#5f5568", "#a3929b"] as const;

/** Everything that the scene needs, already shaded. */
const models: Record<
  ModelName,
  () => THREE.Object3D | Promise<THREE.Object3D>
> = {
  boat() {
    const hull = part(
      "hull",
      [0, 0, 0],
      [
        ...boat(),
        ...placed(tackle(), -1.42, 0.3, 0.12, 0.36),
        ...lantern().map((shape) => shape.move(-1.86, 0.66, -0.1)),
      ],
    );
    shadeCorners(hull, { ground: false, strength: 0.45 });
    return part(
      "boat",
      [0, 0, 0],
      [],
      [
        hull,
        part(
          "glass",
          [-1.7, 1.41, -0.1],
          [box([0.15, 0.2, 0.15], "#ffdf96", 0.02)],
        ),
        part("float", [0, 0, 0], float()),
      ],
    );
  },

  gobul() {
    const rig = gobul();
    rig.getObjectByName("hat")!.add(part("felt", [0, 0, 0], hats.felt()));
    shadeBody(rig);
    for (const i of [1, 2, 3])
      rig.add(
        part(`floatHeart${i}`, [0.45 + i * 0.22, 1.75, 0.5], [heart(0.15)]),
      );
    return rig;
  },

  async "fishing-rod"() {
    const rod = (await rodModel()).scale(1.25, 2.75, 1.25).turn(0, 200);
    return shadeCorners(part("rod", [0, 0, 0], [rod]), { ground: false });
  },

  coast() {
    const land = [
      hill(2, [15, 3, 7]).move(-15, 0, -27),
      hill(3, [11, 1.9, 6]).move(-4.6, 0, -31),
      hill(4, [17, 4.2, 8]).move(15, 0, -28),
      hill(5, [12, 2.5, 6]).move(27, 0, -25),
      hill(6, [14, 2.6, 7]).move(-29, 0, -26),
      hill(12, [6.4, 1.15, 3.6]).move(-6.6, 0, -13),
      ...placed(lighthouse(), -7.4, 0.86, -13.2, 1.3),
      ...[
        [-5.2, 0.7, -12.8, 0.9],
        [-4.6, 0.5, -13.2, 0.75],
        [-8.6, 0.6, -12.6, 0.8],
      ].flatMap(([x, y, z, s], i) =>
        pine(i + 3, s).map((shape) => shape.move(x, y, z)),
      ),
      rock(3, [1.2, 0.7, 0.9]).move(-3, 0, -11.4),
    ];
    const glass = tower(
      [
        { y: 1.525, x: 0.235 },
        { y: 1.845, x: 0.235 },
      ],
      8,
      "#ffdf96",
      0.5,
    ).scale(1.3);
    return part(
      "coast",
      [0, 0, 0],
      [],
      [
        shadeCorners(part("land", [0, 0, 0], land), {
          ground: false,
          reach: 1.4,
          strength: 0.4,
          rays: 90,
        }),
        part("glass", [-7.4, 0.86, -13.2], [glass]),
        part(
          "clouds",
          [0, 0, 0],
          [
            cloud(3, 1.5).move(-17, 4.6, -25),
            cloud(7, 1.1).move(1.5, 6.6, -27),
            cloud(9, 0.8).move(12.5, 5.2, -25),
            cloud(5, 1.2).move(25, 6.4, -26),
            cloud(4, 1).move(-27, 6.6, -26),
          ],
        ),
      ],
    );
  },

  lure: async () =>
    shadeCorners(part("lure", [0, 0, 0], [(await lureModel()).scale(1.55)]), {
      ground: false,
      reach: 0.4,
    }),

  // Threaded on its hook.
  worm: async () =>
    shadeCorners(
      part(
        "worm",
        [0, 0, 0],
        [hook()],
        [
          part(
            "body",
            [0.16, -1.06, 0],
            [(await wormModel()).scale(1.3).turn(78)],
          ),
        ],
      ),
      { ground: false, reach: 0.4 },
    ),

  kingfish: async () =>
    shadeCorners(part("kingfish", [0, 0, 0], [await kingfishModel()]), {
      ground: false,
      reach: 0.5,
    }),

  trout: async () =>
    shadeCorners(part("trout", [0, 0, 0], [await troutModel()]), {
      ground: false,
      reach: 0.5,
    }),

  board: () =>
    shadeCorners(part("board", [0, 0, 0], board()), {
      ground: false,
      reach: 0.4,
      strength: 0.4,
    }),

  reef() {
    const ledge = [
      rock(6, [3.4, 1.5, 2.2], ...stone).move(0.1, -0.42, 0),
      rock(9, [2, 1.7, 1.8], ...stone).move(-1.7, -0.5, -0.4),
      rock(14, [3.4, 2.6, 2.4], ...stone).move(-3.2, -1.1, -0.9),
      rock(3, [1.3, 1, 1.2], ...stone).move(1.6, -0.45, 0.2),
      rock(11, [4.6, 4.6, 3], ...stone).move(-5.4, -1.6, -1.2),
      starfish(0.24, "#c9675a").turn(16, 0, -6).move(1.02, 0.2, 0.72),
    ];
    const left = [
      rock(11, [5.4, 4.2, 3.4], ...stone).move(-1.6, 0, -1.4),
      rock(4, [2.6, 1.9, 2.2], ...stone).move(1.5, 0, 0),
      rock(8, [1.5, 0.8, 1.2], ...stone).move(3.1, 0, 0.9),
    ];
    const right = [
      rock(14, [6, 5.2, 3.8], ...stone).move(2, 0, -1.8),
      rock(6, [3, 2.3, 2.4], ...stone).move(-1.4, 0, -0.3),
      rock(12, [1.3, 0.7, 1.1], ...stone).move(-3.2, 0, 0.8),
    ];
    const shade = { reach: 1.2, strength: 0.45, rays: 90 };
    return part(
      "reef",
      [0, 0, 0],
      [],
      [
        shadeCorners(part("ledge", [0, 0, 0], ledge), {
          ...shade,
          ground: false,
        }),
        shadeCorners(part("left", [0, 0, 0], left), shade),
        shadeCorners(part("right", [0, 0, 0], right), shade),
        shadeCorners(
          part(
            "pin",
            [0, 0, 0],
            [
              pin()[0],
              slab(disc(0.33, 10), 0.2, c.cream, 0.04).move(0, 1.36, 0.66),
            ],
          ),
          { ground: false },
        ),
        part(
          "starfish",
          [0, 0, 0],
          [
            starfish(0.3).move(0, 0.02, 0),
            starfish(0.2, "#c9675a").turn(0, 40, 0).move(0.62, 0.02, 0.3),
          ],
        ),
      ],
    );
  },

  kelp: () =>
    part(
      "kelp",
      [0, 0, 0],
      [],
      [
        ...[2.2, 3, 3.8, 4.8].map((height, i) =>
          part(
            `kelp${i}`,
            [0, 0, 0],
            [kelp(i + 1, height, "#33594e", "#8a9c5c")],
          ),
        ),
      ],
    ),

  chest: () => shadeBody(chest()),
  cranc: () => shadeBody(cranc()),
};
export const modelNames = Object.keys(models) as ModelName[];

const built = new Map<ModelName, Promise<THREE.Object3D>>();
function build(name: ModelName) {
  if (!built.has(name)) built.set(name, Promise.resolve(models[name]()));
  return built.get(name)!;
}

/** As a GLB with small numbers: 16 bits for each position and each colour. */
export async function exportModel(name: ModelName) {
  const root = (await build(name)).clone();
  let faces = 0;
  root.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    const { position, color } = (node.geometry as THREE.BufferGeometry)
      .attributes;
    node.geometry.computeBoundingBox();
    const bounds: THREE.Box3 = node.geometry.boundingBox;
    const center = bounds.getCenter(new THREE.Vector3());
    const size = bounds.getSize(new THREE.Vector3());
    const reach = Math.max(size.x, size.y, size.z) / 2;
    const small = new THREE.BufferGeometry();
    small.setAttribute(
      "position",
      new THREE.BufferAttribute(
        Int16Array.from(position.array, (n, i) =>
          Math.round(((n - center.getComponent(i % 3)) / reach) * 32767),
        ),
        3,
        true,
      ),
    );
    small.setAttribute(
      "color",
      new THREE.BufferAttribute(
        Uint16Array.from(color.array, (n) =>
          Math.round(Math.min(1, Math.max(0, n)) * 65535),
        ),
        3,
        true,
      ),
    );
    // A mouth goes with how far each point is when it is wide open.
    const [open] = node.geometry.morphAttributes.position ?? [];
    if (open) {
      small.morphTargetsRelative = true;
      small.morphAttributes.position = [
        new THREE.BufferAttribute(
          Int16Array.from(open.array as Float32Array, (n, i) =>
            Math.round(((n - position.array[i]) / reach) * 32767),
          ),
          3,
          true,
        ),
      ];
    }
    node.geometry = small;
    node.position.copy(center);
    node.scale.setScalar(reach);
    faces += position.count / 3;
  });
  const file = (await new GLTFExporter().parseAsync(root, {
    binary: true,
    onlyVisible: false,
  })) as ArrayBuffer;
  let text = "";
  for (const byte of new Uint8Array(file)) text += String.fromCharCode(byte);
  return { base64: btoa(text), faces };
}

// A page of the usual size, only to give the pictures the right light and
// colours. Each one is what its box would show.
const UNIT = 160;
const HIGH = 900;
type Picture = StageName | PanoramaName;
const frames = { ...stages, ...panoramas };
/** How far down each one is, from 0 to 1. */
const depths: Record<Picture, number> = {
  sea: 0,
  boat: 0,
  lure: 0.12,
  worm: 0.32,
  board: 0.52,
  spot: 0.7,
  seabed: 1,
  chest: 1,
};
export const pictureNames = Object.keys(depths) as Picture[];
/** The second that looks best, if it is not the one of the greeting. */
const moments: Partial<Record<Picture, number>> = { worm: 5.2, chest: 1.6 };

export async function drawPicture(name: Picture, mood: Mood, pixels: number) {
  const world = createWorld();
  world.add(
    Object.fromEntries(
      await Promise.all(
        modelNames.map(async (model) => [model, (await build(model)).clone()]),
      ),
    ),
  );
  const { size, zero } = frames[name];
  const [width, height] = [size[0] * UNIT, size[1] * UNIT];
  const page: Page = {
    width: Math.max(1440, width),
    height: HIGH,
    water: HIGH * 0.81,
    ground: HIGH * 6.8,
    bottom: HIGH * 7,
    boxes: {},
    words: [],
  };
  const depth = depths[name];
  const y = page.water + (page.ground - page.water) * depth;
  const left = (page.width - width) / 2;
  const top = y - height * zero[1];
  if (name in stages) page.boxes[name as StageName] = { left, top, width };
  else page.boxes.boat = { left: 0, top: 0, width: stages.boat.size[0] * UNIT };
  world.layout(page);
  world.setMood(mood);
  world.only(name);
  if (name === "boat") world.greet("hello");
  if (name === "chest") world.seeChest(true);
  world.update(0);
  world.update(moments[name] ?? 1.1);

  const renderer = createRenderer(pixels * 2, (pixels * 2 * height) / width);
  // From above the water, from above the sand, or face to face.
  const eye =
    depth === 0
      ? y - 0.62 * UNIT
      : depth === 1
        ? y - 1.9 * UNIT
        : top + height / 2;
  world.render(renderer, {
    left,
    top,
    width,
    height,
    eye: [page.width / 2, eye],
  });

  return copy(renderer, pixels, Math.round((pixels * height) / width));
}

/** One model alone, for the page of credits. */
export async function drawModel(
  name: ModelName,
  width: number,
  height: number,
) {
  const object = (await build(name)).clone();
  object.rotation.set(...turned[name]!);
  const scene = new THREE.Scene();
  scene.add(lights(), object);
  const bounds = new THREE.Box3().setFromObject(object);
  const { x, y } = bounds.getSize(new THREE.Vector3());
  const camera = lookAt(
    Math.max((x * height) / width, y) * 1.2,
    bounds.getCenter(new THREE.Vector3()).toArray(),
    { ratio: width / height, above: 10 },
  );
  const renderer = createRenderer(width * 2, height * 2);
  renderer.render(scene, camera);
  const element = copy(renderer, width, height);
  return element;
}
const turned: Partial<Record<ModelName, [number, number, number]>> = {
  kingfish: [0, -0.4, 0],
  trout: [0, -0.4, 0],
  "fishing-rod": [0, 0.3, -1.25],
  lure: [0, 0.5, 1.35],
  worm: [0, 0, 0],
};

/** The drawing at half its size, which softens the edges. */
function copy(renderer: THREE.WebGLRenderer, width: number, height: number) {
  const element = document.createElement("canvas");
  [element.width, element.height] = [width, height];
  const context = element.getContext("2d")!;
  context.imageSmoothingQuality = "high";
  context.drawImage(renderer.domElement, 0, 0, width, height);
  renderer.dispose();
  renderer.forceContextLoss();
  return element;
}
