// Low poly modelling. Every shape is a list of loose triangles with one flat
// colour each, so the facets always show.
import * as THREE from "three";
import { MeshBVH } from "three-mesh-bvh";

export type Point = [x: number, y: number, z: number];
export type Color = string;
/** A colour, or one for each face from where it is and where it looks. */
export type Paint =
  Color | ((center: THREE.Vector3, normal: THREE.Vector3) => Color);

/** The same numbers every time, or the drawings would change on each build. */
export function randomFrom(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Shape {
  constructor(
    public points: THREE.Vector3[] = [],
    public colors: THREE.Color[] = [],
  ) {}

  add(...others: Shape[]) {
    for (const other of others) {
      this.points.push(...other.points);
      this.colors.push(...other.colors);
    }
    return this;
  }

  each(change: (point: THREE.Vector3) => void) {
    this.points.forEach(change);
    return this;
  }

  move(x: number, y: number, z: number) {
    return this.each((point) => point.add(new THREE.Vector3(x, y, z)));
  }

  scale(x: number, y = x, z = x) {
    this.each((point) => point.multiply(new THREE.Vector3(x, y, z)));
    return x * y * z < 0 ? this.flip() : this;
  }

  /** In degrees, around x, then y, then z. */
  turn(x: number, y = 0, z = 0) {
    const rotation = new THREE.Euler(
      ...([x, y, z].map((d) => (d * Math.PI) / 180) as Point),
      "ZYX",
    );
    return this.each((point) => point.applyEuler(rotation));
  }

  flip() {
    for (let i = 0; i < this.points.length; i += 3)
      [this.points[i], this.points[i + 1]] = [
        this.points[i + 1],
        this.points[i],
      ];
    return this;
  }

  copy() {
    return new Shape(
      this.points.map((point) => point.clone()),
      this.colors.map((color) => color.clone()),
    );
  }

  mirror() {
    return this.copy().scale(-1, 1, 1);
  }

  /** Moves the corners a little. Those shared by several faces stay together. */
  jitter(amount: number, seed = 1) {
    return this.each((point) => {
      const key = point
        .toArray()
        .reduce(
          (sum, n, i) => sum + Math.round(n * 500) * [73, 179, 283][i],
          0,
        );
      const random = randomFrom(key * 7919 + seed);
      point.x += (random() - 0.5) * 2 * amount;
      point.y += (random() - 0.5) * 2 * amount;
      point.z += (random() - 0.5) * 2 * amount;
    });
  }

  /** Paints every face, each one slightly lighter or darker than the next. */
  paint(paint: Paint, variety = 0.05, seed = 1) {
    const random = randomFrom(seed * 97 + 13);
    const faces = flatFaces(this.points);
    const shifts = faces.map(() => (random() - 0.5) * 2 * variety);
    this.colors = [];
    for (let i = 0; i < this.points.length; i += 3) {
      const face = new THREE.Triangle(
        ...(this.points.slice(i, i + 3) as Triple),
      );
      const color = new THREE.Color(
        typeof paint === "string"
          ? paint
          : paint(
              face.getMidpoint(new THREE.Vector3()),
              face.getNormal(new THREE.Vector3()),
            ),
      );
      this.colors.push(color.multiplyScalar(1 + shifts[faces[i / 3]]));
    }
    return this;
  }

  geometry() {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(
        this.points.flatMap((point) => point.toArray()),
        3,
      ),
    );
    geometry.setAttribute(
      "color",
      new THREE.Float32BufferAttribute(
        this.colors.flatMap((color) =>
          [color, color, color].flatMap((c) => c.toArray()),
        ),
        3,
      ),
    );
    return geometry;
  }
}

type Triple = [THREE.Vector3, THREE.Vector3, THREE.Vector3];

/** Calls back with every two triangles that share an edge. */
export function eachEdge(
  points: THREE.Vector3[],
  found: (one: number, other: number) => void,
) {
  const name = (point: THREE.Vector3) =>
    point
      .toArray()
      .map((n) => Math.round(n * 1e4))
      .join();
  const names = points.map(name);
  const edges = new Map<string, number[]>();
  for (let i = 0; i < points.length; i++) {
    const triangle = Math.floor(i / 3);
    const next = triangle * 3 + ((i + 1) % 3);
    const key = [names[i], names[next]].sort().join(" ");
    const others = edges.get(key);
    others?.forEach((other) => found(triangle, other));
    if (others) others.push(triangle);
    else edges.set(key, [triangle]);
  }
}

/** The flat face that each triangle is part of, so that it gets one tone and
 *  nobody sees how it is cut. */
function flatFaces(points: THREE.Vector3[]) {
  const normals = Array.from({ length: points.length / 3 }, (_, i) =>
    new THREE.Triangle(...(points.slice(i * 3, i * 3 + 3) as Triple)).getNormal(
      new THREE.Vector3(),
    ),
  );
  const faces = normals.map((_, i) => i);
  const first = (i: number): number =>
    faces[i] === i ? i : (faces[i] = first(faces[i]));
  eachEdge(points, (one, other) => {
    if (normals[one].dot(normals[other]) > 0.9999)
      faces[first(one)] = first(other);
  });
  return faces.map((_, i) => first(i));
}

const v = (point: Point) => new THREE.Vector3(...point);

export function triangles(faces: Point[][], paint: Paint = "#ffffff") {
  const shape = new Shape();
  for (const face of faces)
    for (let i = 1; i < face.length - 1; i++)
      shape.points.push(v(face[0]), v(face[i]), v(face[i + 1]));
  return shape.paint(paint, 0);
}

/** Skin over rings of the same number of corners. The ends are closed. */
export function skin(rings: THREE.Vector3[][], paint: Paint = "#ffffff") {
  const shape = new Shape();
  const face = (...corners: THREE.Vector3[]) => {
    const [a, b, c] = corners;
    // A ring that is only a point leaves faces without area.
    if (
      a.distanceTo(b) < 1e-5 ||
      b.distanceTo(c) < 1e-5 ||
      a.distanceTo(c) < 1e-5
    )
      return;
    shape.points.push(a.clone(), b.clone(), c.clone());
  };
  const middle = (ring: THREE.Vector3[]) =>
    ring
      .reduce((sum, point) => sum.add(point), new THREE.Vector3())
      .divideScalar(ring.length);

  for (let r = 0; r < rings.length - 1; r++) {
    const [low, high] = [rings[r], rings[r + 1]];
    for (let i = 0; i < low.length; i++) {
      const next = (i + 1) % low.length;
      // The diagonal changes side from one face to the next.
      if ((i + r) % 2) {
        face(low[i], low[next], high[next]);
        face(low[i], high[next], high[i]);
      } else {
        face(low[i], low[next], high[i]);
        face(low[next], high[next], high[i]);
      }
    }
  }
  const [first, last] = [rings[0], rings[rings.length - 1]];
  const [bottom, top] = [middle(first), middle(last)];
  for (let i = 0; i < first.length; i++) {
    const next = (i + 1) % first.length;
    face(first[next], first[i], bottom);
    face(last[i], last[next], top);
  }
  return outwards(shape).paint(paint);
}

/** Turns the faces of a closed shape so that all of them look outside. */
function outwards(shape: Shape) {
  let volume = 0;
  for (let i = 0; i < shape.points.length; i += 3) {
    const [a, b, c] = shape.points.slice(i, i + 3);
    volume += a.dot(b.clone().cross(c));
  }
  return volume < 0 ? shape.flip() : shape;
}

export type Ring = {
  y: number;
  x: number; // half its width
  z?: number; // half its depth
  at?: [x: number, z: number]; // its centre
  square?: number; // 0 is an ellipse; 1, almost a rectangle
  tilt?: number; // how much the front rises
};

/** A solid of horizontal rings, from the bottom up. */
export function tower(rings: Ring[], sides: number, paint?: Paint, spin = 0) {
  return skin(
    rings.map(({ y, x, z = x, at = [0, 0], square = 0, tilt = 0 }) =>
      Array.from({ length: sides }, (_, i) => {
        // Goes round against the clock seen from below, so faces look outside.
        const angle = -((i + spin) / sides) * Math.PI * 2 + Math.PI / 2;
        const power = 1 - square * 0.6;
        const [c, s] = [Math.cos(angle), Math.sin(angle)];
        const dz = Math.sign(s) * Math.abs(s) ** power * z;
        return new THREE.Vector3(
          at[0] + Math.sign(c) * Math.abs(c) ** power * x,
          y + (z ? (dz / z) * tilt : 0),
          at[1] + dz,
        );
      }),
    ),
    paint,
  );
}

/** A tube along a path, with a radius for each point, or [wide, thick]. */
export function tube(
  path: Point[],
  radii: (number | [wide: number, thick: number])[],
  sides: number,
  paint?: Paint,
  up: Point = [0, 0, 1],
) {
  const points = path.map(v);
  let side = v(up);
  const rings = points.map((point, i) => {
    const ahead = points[Math.min(i + 1, points.length - 1)]
      .clone()
      .sub(points[Math.max(i - 1, 0)])
      .normalize();
    side = side.clone().addScaledVector(ahead, -side.dot(ahead)).normalize();
    const other = ahead.clone().cross(side);
    const radius = radii[Math.min(i, radii.length - 1)];
    const [wide, thick] = Array.isArray(radius) ? radius : [radius, radius];
    return Array.from({ length: sides }, (_, k) => {
      const angle = (k / sides) * Math.PI * 2;
      return point
        .clone()
        .addScaledVector(other, Math.cos(angle) * wide)
        .addScaledVector(side, Math.sin(angle) * thick);
    });
  });
  return skin(rings, paint);
}

/** A flat outline with a raised middle on both sides, like a fin. It lies on
 *  the plane of x and y. */
export function fin(
  outline: [x: number, y: number][],
  thickness: number,
  paint: Paint = "#ffffff",
  middle?: [x: number, y: number],
) {
  const area = outline.reduce((sum, [x, y], i) => {
    const [nx, ny] = outline[(i + 1) % outline.length];
    return sum + x * ny - nx * y;
  }, 0);
  const points = area < 0 ? [...outline].reverse() : outline;
  const center =
    middle ??
    (points.reduce(
      ([sx, sy], [x, y]) => [sx + x / points.length, sy + y / points.length],
      [0, 0],
    ) as [number, number]);
  const faces: Point[][] = [];
  points.forEach(([x, y], i) => {
    const [nx, ny] = points[(i + 1) % points.length];
    faces.push(
      [
        [x, y, 0],
        [nx, ny, 0],
        [...center, thickness / 2],
      ],
      [
        [nx, ny, 0],
        [x, y, 0],
        [...center, -thickness / 2],
      ],
    );
  });
  return triangles(faces).paint(paint);
}

/** A flat outline with straight sides, and an edge cut at an angle. */
export function slab(
  outline: [x: number, y: number][],
  depth: number,
  paint: Paint = "#ffffff",
  bevel = 0,
) {
  const shape = new THREE.Shape(
    outline.map(([x, y]) => new THREE.Vector2(x, y)),
  );
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: depth - bevel * 2,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: 1,
    steps: 1,
    curveSegments: 1,
  });
  return fromGeometry(geometry, paint).move(0, 0, bevel - depth / 2);
}

/** A box with its edges cut. The top can be narrower than the bottom. */
export function box(
  [width, height, depth]: Point,
  paint: Paint = "#ffffff",
  bevel = Math.min(width, height, depth) * 0.14,
  top: [x: number, z: number] = [1, 1],
) {
  const corner = (x: number, z: number): [number, number][] => [
    [x - bevel, z],
    [x, z - bevel],
  ];
  const ring = (y: number, x: number, z: number) => {
    const quarter = corner(x, z);
    return [
      ...quarter.map(([a, b]) => [a, b]),
      ...[...quarter].reverse().map(([a, b]) => [a, -b]),
      ...quarter.map(([a, b]) => [-a, -b]),
      ...[...quarter].reverse().map(([a, b]) => [-a, b]),
    ].map(([a, b]) => new THREE.Vector3(a, y, b));
  };
  const [w, d] = [width / 2, depth / 2];
  return skin(
    [
      ring(0, w - bevel, d - bevel),
      ring(bevel, w, d),
      ring(height - bevel, w * top[0], d * top[1]),
      ring(height, w * top[0] - bevel, d * top[1] - bevel),
    ],
    paint,
  );
}

/** A ball of 20, 80 or 320 faces. */
export function ball(radius: number, detail = 1, paint: Paint = "#ffffff") {
  return fromGeometry(new THREE.IcosahedronGeometry(radius, detail), paint);
}

/** The part of a ball around its top, down to an angle in degrees. The bottom is
 *  closed, and 180 is the whole ball. */
export function dome(
  radius: number,
  angle: number,
  sides: number,
  steps: number,
  paint: Paint = "#ffffff",
) {
  return tower(
    Array.from({ length: steps + 1 }, (_, i) => {
      const turn = ((1 - i / steps) * angle * Math.PI) / 180;
      return {
        y: Math.cos(turn) * radius,
        x: Math.max(1e-4, Math.sin(turn) * radius),
      };
    }),
    sides,
    undefined,
    0.5,
  ).paint(paint, 0.02);
}

export function fromGeometry(geometry: THREE.BufferGeometry, paint: Paint) {
  const loose = geometry.index ? geometry.toNonIndexed() : geometry;
  const position = loose.getAttribute("position");
  const shape = new Shape();
  for (let i = 0; i < position.count; i++)
    shape.points.push(new THREE.Vector3().fromBufferAttribute(position, i));
  return shape.paint(paint);
}

/** The colours stay between a and b. */
export function mix(a: Color, b: Color, amount: number) {
  return `#${new THREE.Color(a)
    .lerp(new THREE.Color(b), Math.min(1, Math.max(0, amount)))
    .getHexString()}`;
}

/** A named group with its shapes and parts, placed at a point and turned. */
export function part(
  name: string,
  at: Point,
  shapes: Shape[],
  parts: THREE.Object3D[] = [],
) {
  const group = new THREE.Group();
  group.name = name;
  group.position.set(...at);
  if (shapes.length) {
    const mesh = new THREE.Mesh(
      new Shape().add(...shapes).geometry(),
      facets(),
    );
    group.add(mesh);
  }
  if (parts.length) group.add(...parts);
  return group;
}

let material: THREE.MeshLambertMaterial | undefined;
export const facets = () =>
  (material ??= new THREE.MeshLambertMaterial({
    vertexColors: true,
    flatShading: true,
  }));

/** Darkens the faces that others cover, once and for all: soft light without
 *  shadows to compute. */
export function shadeCorners(
  root: THREE.Object3D,
  { strength = 0.5, reach = 1, ground = true, rays = 160 } = {},
) {
  root.updateMatrixWorld(true);
  const meshes: THREE.Mesh[] = [];
  root.traverseVisible((object) => {
    if (object instanceof THREE.Mesh) meshes.push(object);
  });
  // Every triangle in the space of the world, to look for what is in the way.
  const corners = meshes.map((mesh) => {
    const position = mesh.geometry.getAttribute("position");
    const points = Array.from({ length: position.count }, (_, i) =>
      new THREE.Vector3()
        .fromBufferAttribute(position, i)
        .applyMatrix4(mesh.matrixWorld),
    );
    // The faces of a mirrored part go round the other way.
    return mesh.matrixWorld.determinant() < 0
      ? new Shape(points).flip().points
      : points;
  });
  const tree = new MeshBVH(
    new THREE.BufferGeometry().setFromPoints(corners.flat()),
  );

  const random = randomFrom(5);
  const directions = Array.from({ length: rays }, () =>
    new THREE.Vector3().setFromSphericalCoords(
      1,
      Math.acos(random() * 2 - 1),
      random() * Math.PI * 2,
    ),
  );
  /** From 0 to 1, or nothing if the point is inside of something else. */
  const coverAt = (at: THREE.Vector3, normal: THREE.Vector3) => {
    const origin = at.clone().addScaledVector(normal, 2e-3);
    let [covered, inside] = [0, 0];
    for (const direction of directions) {
      const ray = new THREE.Ray(origin, direction.clone());
      if (ray.direction.dot(normal) < 0) ray.direction.negate();
      const hit = tree.raycastFirst(ray, THREE.DoubleSide, 0, reach);
      if (hit && hit.face!.normal.dot(ray.direction) > 0) inside++;
      let distance = hit?.distance ?? reach;
      if (ground && ray.direction.y < -1e-4)
        distance = Math.min(distance, -origin.y / ray.direction.y);
      covered +=
        Math.max(0, 1 - distance / reach) * ray.direction.dot(normal) * 2;
    }
    return inside > rays * 0.6 ? undefined : Math.min(1, covered / rays);
  };

  meshes.forEach((mesh, m) => {
    const points = corners[m];
    const faces = flatFaces(points);
    const cover = faces.map(() => 0);
    const size = faces.map(() => 0);
    faces.forEach((face, i) => {
      const triangle = new THREE.Triangle(
        ...(points.slice(i * 3, i * 3 + 3) as Triple),
      );
      const normal = triangle.getNormal(new THREE.Vector3());
      const middle = triangle.getMidpoint(new THREE.Vector3());
      const { a, b, c } = triangle;
      const isBig = Math.max(a.distanceTo(b), a.distanceTo(c)) > reach * 0.2;
      const spots = isBig
        ? [middle, ...[a, b, c].map((end) => middle.clone().lerp(end, 0.6))]
        : [middle];
      for (const spot of spots) {
        const covered = coverAt(spot, normal);
        if (covered === undefined) continue;
        const weight = (triangle.getArea() + 1e-9) / spots.length;
        cover[face] += covered * weight;
        size[face] += weight;
      }
    });
    const tones = faces.map((face) =>
      size[face] ? cover[face] / size[face] : 1,
    );
    // A dark one alone among light ones looks like a hole.
    const around = faces.map(() => [0, 0]);
    eachEdge(points, (one, other) => {
      if (faces[one] === faces[other]) return;
      for (const [i, k] of [
        [one, other],
        [other, one],
      ]) {
        around[faces[i]][0] += tones[k];
        around[faces[i]][1]++;
      }
    });
    const color = mesh.geometry.getAttribute("color");
    for (let i = 0; i < points.length; i++) {
      const triangle = Math.floor(i / 3);
      const [sum, count] = around[faces[triangle]];
      const covered = count
        ? Math.min(tones[triangle], sum / count + 0.1)
        : tones[triangle];
      const light = 1 - strength * covered;
      // Shadows are bluish, as under the sky.
      color.setXYZ(
        i,
        color.getX(i) * light ** 1.1,
        color.getY(i) * light,
        color.getZ(i) * light ** 0.85,
      );
    }
  });
  return root;
}
