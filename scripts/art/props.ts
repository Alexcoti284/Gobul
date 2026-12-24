// Things that the characters carry, and the ones around them.
import * as THREE from "three";

import { disc } from "./face";
import {
  ball,
  box,
  fin,
  mix,
  part,
  randomFrom,
  Shape,
  slab,
  tower,
  tube,
  type Point,
} from "./kit";

const wood = "#b98a5e";
const woodDark = "#8f6545";
const coral = "#d9674f";
const pearl = "#f3f1e4";
const steel = "#7d93a0";

/** Floats at zero. */
export function float() {
  return [
    tower(
      [
        { y: -0.12, x: 0.03 },
        { y: -0.08, x: 0.085 },
        { y: 0.0, x: 0.115 },
      ],
      9,
      pearl,
    ),
    tower(
      [
        { y: 0.0, x: 0.115 },
        { y: 0.07, x: 0.09 },
        { y: 0.12, x: 0.03 },
      ],
      9,
      coral,
    ),
    tube(
      [
        [0, 0.1, 0],
        [0, 0.26, 0],
      ],
      [0.018, 0.014],
      5,
      "#f0c663",
    ),
  ];
}

/** One unit long, from zero down. */
export const line = () =>
  tube(
    [
      [0, 0, 0],
      [0, -1, 0],
    ],
    [0.011],
    4,
    "#e8f0ee",
  );

export function letter() {
  const [w, h] = [0.3, 0.2];
  return [
    slab(
      [
        [-w, -h],
        [w, -h],
        [w, h],
        [-w, h],
      ],
      0.05,
      pearl,
    ),
    fin(
      [
        [-w, h],
        [w, h],
        [0, -0.03],
      ],
      0.03,
      "#dfd9c4",
    ).move(0, 0, 0.03),
    slab(disc(0.06, 7), 0.03, coral).move(0, 0, 0.045),
  ];
}

export function oar() {
  return [
    tube(
      [
        [0, 0.02, 0],
        [0, 1.5, 0],
      ],
      [0.042, 0.04],
      6,
      wood,
    ),
    tube(
      [
        [-0.13, 1.52, 0],
        [0.13, 1.52, 0],
      ],
      [0.045],
      6,
      woodDark,
    ),
    fin(
      [
        [-0.05, 0.12],
        [-0.14, -0.06],
        [-0.15, -0.36],
        [-0.08, -0.5],
        [0.08, -0.5],
        [0.15, -0.36],
        [0.14, -0.06],
        [0.05, 0.12],
      ],
      0.1,
      (at) => (at.y < -0.3 ? coral : wood),
    ),
  ];
}

export const zed = (size = 0.17, color = "#8fc3d4") =>
  slab(
    (
      [
        [-1, 1],
        [1, 1],
        [1, 0.5],
        [-0.2, -0.5],
        [1, -0.5],
        [1, -1],
        [-1, -1],
        [-1, -0.5],
        [0.2, 0.5],
        [-1, 0.5],
      ] as [number, number][]
    ).map(([x, y]) => [x * size, y * size]),
    size * 0.7,
    color,
  );

/** A heap of coins, with some pearls among them. */
function treasure() {
  const random = randomFrom(8);
  const [wide, deep] = [0.7, 0.42];
  const height = (x: number, z: number) =>
    0.24 * Math.max(0, 1 - (x / wide) ** 2 - (z / deep) ** 2) ** 0.7 - 0.03;
  // Spread around, from the middle to the edge.
  const spot = (i: number, count: number) => {
    const [turn, r] = [i * 2.4, Math.sqrt((i + 0.4) / count) * 0.86];
    return [Math.cos(turn) * r * wide, Math.sin(turn) * r * deep];
  };
  const coins = Array.from({ length: 24 }, (_, i) => {
    const [x, z] = spot(i, 24);
    return slab(disc(0.125, 8), 0.04, i % 4 ? "#ecc161" : "#d8a045")
      .turn(-90, random() * 90)
      .turn((z / deep) * 34 + (random() - 0.5) * 26, 0, (x / wide) * -30)
      .move(x, height(x, z) + 0.02, z);
  });
  const pearls = [3, 8, 13, 17, 22].map((i) => {
    const [x, z] = spot(i, 24);
    return ball(0.075 + random() * 0.02, 1, pearl).move(
      x + 0.05,
      height(x, z) + 0.08,
      z + 0.03,
    );
  });
  const heap = tower(
    [
      { y: -0.06, x: wide, z: deep },
      { y: 0.07, x: wide * 0.8, z: deep * 0.8 },
      { y: 0.18, x: wide * 0.4, z: deep * 0.4 },
    ],
    10,
    "#c98f3b",
  );
  // It covers what shines through the crack when the lid moves.
  const base = box([wide * 2 - 0.04, 0.05, deep * 2 - 0.02], "#b98032", 0.01);
  return [base, heap, ...coins, ...pearls];
}

/** The lid opens from behind. */
export function chest() {
  const [w, h, d] = [1.5, 0.62, 0.96];
  const iron = "#e0b45c";
  const bands = [-0.52, 0.52].map((x) =>
    box([0.13, h + 0.02, d + 0.06], iron, 0.02).move(x, 0, 0),
  );
  const planks = [0.05, 0.24, 0.43].map((y, i) =>
    box([w, 0.17, d], i % 2 ? wood : mix(wood, woodDark, 0.35), 0.025).move(
      0,
      y,
      0,
    ),
  );
  const arch = (radius: number, width: number, color: string) => {
    const steps = 6;
    const side = Array.from({ length: steps + 1 }, (_, i): [number, number] => {
      const angle = (i / steps) * Math.PI;
      return [Math.cos(angle) * radius, Math.sin(angle) * radius * 0.86];
    });
    return slab(side, width, color, 0.02).turn(0, 90);
  };
  const lid = part(
    "lid",
    [0, h, -d / 2],
    [
      arch(d / 2, w, mix(wood, woodDark, 0.15)).move(0, 0, d / 2),
      ...[-0.52, 0.52].map((x) =>
        arch(d / 2 + 0.035, 0.13, iron).move(x, 0, d / 2),
      ),
      box([w + 0.03, 0.07, d + 0.04], woodDark, 0.02).move(0, -0.02, d / 2),
      box([0.24, 0.26, 0.08], iron, 0.03).move(0, -0.13, d + 0.03),
      slab(disc(0.045, 6), 0.03, "#4a3426").move(0, -0.02, d + 0.075),
    ],
  );
  const inside = part(
    "glow",
    [0, h - 0.02, 0],
    [box([w - 0.16, 0.05, d - 0.16], "#ffe9a8", 0.01)],
  );
  const pearls = part("pearls", [0, h, 0], treasure());
  return part(
    "chest",
    [0, 0, 0],
    [],
    [part("body", [0, 0, 0], [...planks, ...bands], [lid, inside, pearls])],
  );
}

/** A ribbon of seaweed, about one unit tall. It waves in the scene. */
export function kelp(
  seed: number,
  height: number,
  color = "#4d6b4a",
  tip = "#8a9a55",
) {
  const random = randomFrom(seed);
  const steps = Math.max(4, Math.round(height * 3));
  const lean = (random() - 0.5) * 0.5;
  const path = Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    return new THREE.Vector2(
      Math.sin(t * 5 + seed) * 0.12 * height * 0.5 + lean * t * height * 0.4,
      t * height,
    );
  });
  const shape = new Shape();
  const twist = random() * Math.PI;
  const edge = (i: number, side: number) => {
    const t = i / steps;
    const wide =
      (0.05 + 0.13 * Math.sin(Math.min(1, t * 1.15) * Math.PI)) *
      (0.75 + (i % 2) * 0.5) *
      Math.min(1.5, 0.6 + height * 0.3);
    const angle = twist + t * 2.2;
    return new THREE.Vector3(
      path[i].x + Math.cos(angle) * wide * side,
      path[i].y,
      Math.sin(angle) * wide * side,
    );
  };
  for (let i = 0; i < steps; i++) {
    const [a, b, c, d] = [
      edge(i, -1),
      edge(i, 1),
      edge(i + 1, 1),
      edge(i + 1, -1),
    ];
    const last = i === steps - 1;
    shape.points.push(a, b, last ? path3(path[i + 1]) : c);
    if (!last) shape.points.push(a.clone(), c.clone(), d);
    // The other side.
    shape.points.push(
      b.clone(),
      a.clone(),
      last ? path3(path[i + 1]) : c.clone(),
    );
    if (!last) shape.points.push(c.clone(), a.clone(), d.clone());
  }
  return shape.paint((at) => mix(color, tip, at.y / height), 0.08, seed);
}

const path3 = (point: THREE.Vector2) => new THREE.Vector3(point.x, point.y, 0);

export function starfish(size: number, color = "#d98a5f") {
  return fin(
    Array.from({ length: 10 }, (_, i): [number, number] => {
      const angle = (i / 10) * Math.PI * 2 + 0.3;
      const r = i % 2 ? size * 0.42 : size;
      return [Math.cos(angle) * r, Math.sin(angle) * r];
    }),
    size * 0.5,
    color,
  ).turn(-90);
}

/** A rowing boat, with the bow to the right. It is open, and floats at zero. */
export function boat() {
  const length = 4.2;
  const stations = 9;
  const hull = "#eef0e6";
  const stripe = "#d2694f";
  const under = "#3f6f80";
  const plank = "#c79d6d";
  // Half of the width, the height of the edge and the depth, along the boat.
  const at = (i: number) => {
    const t = i / (stations - 1);
    const bow = Math.max(0, (t - 0.62) / 0.38);
    const stern = Math.sin(Math.min(1, t * 2) * (Math.PI / 2));
    return {
      x: (t - 0.5) * length + bow ** 2 * 0.18,
      wide: Math.max(
        0.015,
        0.8 * Math.cos(bow ** 1.7 * (Math.PI / 2)) * (0.86 + 0.14 * stern),
      ),
      edge: 0.52 + bow ** 2 * 0.34 + Math.max(0, 0.2 - t) * 0.5,
      keel: -0.3 + bow ** 2 * 0.46,
    };
  };
  const ring = (i: number, inside: number) => {
    const s = at(i);
    const w = Math.max(0.012, s.wide - inside);
    const floor = s.keel + (inside ? 0.16 : 0);
    // From one edge to the other, under the keel.
    return [
      new THREE.Vector3(s.x, s.edge, w),
      new THREE.Vector3(s.x, s.edge - 0.13, w * 0.985),
      new THREE.Vector3(s.x, 0.06 + (s.keel + 0.3) * 0.8, w * 0.9),
      new THREE.Vector3(s.x, floor + 0.05, w * 0.52),
      new THREE.Vector3(s.x, floor, 0),
      new THREE.Vector3(s.x, floor + 0.05, -w * 0.52),
      new THREE.Vector3(s.x, 0.06 + (s.keel + 0.3) * 0.8, -w * 0.9),
      new THREE.Vector3(s.x, s.edge - 0.13, -w * 0.985),
      new THREE.Vector3(s.x, s.edge, -w),
    ];
  };
  const wall = (inside: number) => {
    const shape = new Shape();
    for (let i = 0; i < stations - 1; i++) {
      const [a, b] = [ring(i, inside), ring(i + 1, inside)];
      for (let k = 0; k < a.length - 1; k++) {
        const quad = [a[k], b[k], b[k + 1], a[k + 1]].map((p) => p.clone());
        shape.points.push(
          quad[0],
          quad[1],
          quad[2],
          quad[0].clone(),
          quad[2].clone(),
          quad[3],
        );
      }
    }
    return shape;
  };
  const outside = wall(0)
    .flip()
    .paint((center) => {
      const i = ((center.x / length + 0.5) * (stations - 1)) | 0;
      const edge = at(Math.min(stations - 1, Math.max(0, i))).edge;
      if (center.y > edge - 0.16) return stripe;
      return center.y < 0.02 ? under : hull;
    }, 0.03);
  const inner = wall(0.07).paint(plank, 0.06);
  // The stern is a flat board.
  const back = ring(0, 0);
  const transom = new Shape();
  for (let k = 1; k < back.length - 1; k++) {
    transom.points.push(back[0].clone(), back[k].clone(), back[k + 1].clone());
    transom.points.push(back[0].clone(), back[k + 1].clone(), back[k].clone());
  }
  transom.paint((center) => (center.y > 0.42 ? stripe : hull), 0.03);
  const rim = [1, -1].map((side) =>
    tube(
      Array.from({ length: stations }, (_, i): Point => {
        const s = at(i);
        return [s.x, s.edge + 0.01, side * (s.wide - 0.03)];
      }),
      [[0.06, 0.045]],
      5,
      "#b4533d",
      [0, 1, 0],
    ),
  );
  const seats = [-0.85, 0.75].map((x) =>
    box([0.36, 0.07, 1.42], mix(plank, woodDark, 0.25), 0.015).move(x, 0.27, 0),
  );
  const fender = (x: number) => [
    ball(0.13, 1, pearl).scale(1, 1.2, 1).move(x, 0.12, 0.88),
    tube(
      [
        [x, 0.25, 0.87],
        [x, 0.5, 0.79],
      ],
      [0.014],
      4,
      steel,
    ),
  ];
  return [
    outside,
    inner,
    transom,
    ...rim,
    ...seats,
    ...fender(-0.95),
    ...fender(0.55),
  ];
}

export function rock(
  seed: number,
  [width, height, depth]: Point,
  color = "#6f6a78",
  top = "#8f8b94",
) {
  const random = randomFrom(seed);
  const spin = random() * 360;
  return ball(0.5, 1)
    .each((point) => {
      const key = Math.round(point.x * 90 + point.y * 170 + point.z * 310);
      point.multiplyScalar(0.86 + randomFrom(key + seed * 31)() * 0.3);
      // Flat sides, as if it had been cut.
      point.y = Math.min(point.y, 0.42);
    })
    .turn(0, spin)
    .scale(width, height, depth)
    .move(0, height * 0.22, 0)
    .paint((_, normal) => mix(color, top, normal.y * 0.9 + 0.1), 0.06, seed);
}
