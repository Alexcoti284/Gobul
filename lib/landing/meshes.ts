// The shapes of the landing that depend on the size of the page: the sea, the
// sand and the fishing line.
import * as THREE from "three";

/** The same numbers every time, or the scene and its pictures would differ. */
export function randomFrom(seed: number) {
  let state = seed;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) | 0;
    return (state >>> 0) / 4294967296;
  };
}

/** Ground as wide as the view at any distance, in triangles that look about the
 *  same size. It starts at the glass. */
export function carpet(
  half: number,
  eye: number,
  cell: number,
  far: number,
  height: (x: number, z: number) => number = () => 0,
) {
  const random = randomFrom(7);
  const count = Math.ceil((half * 2) / cell);
  const rows = [0];
  while (rows[rows.length - 1] < far) {
    const d = rows[rows.length - 1];
    rows.push(d + cell * (0.8 + (d / eye) * 1.1));
  }
  const [position, own, index]: number[][] = [[], [], []];
  rows.forEach((d, r) => {
    const grow = 1 + d / eye;
    for (let i = 0; i <= count; i++) {
      const x = ((i / count) * 2 - 1) * half * grow;
      const shift = (random() - 0.5) * cell * 0.5 * grow;
      const deep = r ? (random() - 0.5) * cell * 0.5 * grow : 0;
      position.push(x + shift, height(x + shift, -d - deep), -d - deep);
      own.push(random() * Math.PI * 2, random());
      if (!r || !i) continue;
      const [a, b] = [(r - 1) * (count + 1) + i - 1, r * (count + 1) + i - 1];
      if ((i + r) % 2) index.push(a, a + 1, b, a + 1, b + 1, b);
      else index.push(a, a + 1, b + 1, a, b + 1, b);
    }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(position, 3),
  );
  geometry.setAttribute("aOwn", new THREE.Float32BufferAttribute(own, 2));
  geometry.setIndex(index);
  return { geometry, count };
}

/** Hangs from the front of a carpet, in rows of triangles down to each depth. */
export function curtain(
  { geometry: from, count }: ReturnType<typeof carpet>,
  depths: number[],
) {
  const random = randomFrom(3);
  const front = from.getAttribute("position");
  const own = from.getAttribute("aOwn");
  const cell = front.getX(1) - front.getX(0);
  const rows = [0, ...depths].map((depth) =>
    Array.from({ length: count + 1 }, (_, i) =>
      depth
        ? [
            front.getX(i) + (random() - 0.5) * cell * 0.9,
            -depth * (0.82 + random() * 0.36),
            0,
          ]
        : [front.getX(i), front.getY(i), 0],
    ),
  );
  const [position, more, face]: number[][] = [[], [], []];
  for (let r = 1; r < rows.length; r++)
    for (let i = 0; i < count; i++) {
      const [a, b] = [
        [r - 1, i],
        [r, i],
      ];
      const [c, d] = [
        [r - 1, i + 1],
        [r, i + 1],
      ];
      for (const corners of (i + r) % 2
        ? [
            [a, b, c],
            [b, d, c],
          ]
        : [
            [a, b, d],
            [a, d, c],
          ]) {
        const tint = random();
        for (const [row, k] of corners) {
          position.push(...rows[row][k]);
          more.push(own.getX(k), own.getY(k));
          face.push(r - 1, tint);
        }
      }
    }
  const geometry = new THREE.BufferGeometry();
  const set = (name: string, values: number[], size: number) =>
    geometry.setAttribute(name, new THREE.Float32BufferAttribute(values, size));
  set("position", position, 3);
  set("aOwn", more, 2);
  set("aFace", face, 2);
  return geometry;
}

export const ripples = (x: number, z: number) =>
  Math.sin(z * 2.1 + Math.sin(x * 0.7) * 1.1 + x * 0.24) * 0.07 +
  Math.sin(x * 0.45 + z * 0.3) * 0.14 * Math.min(1, -z / 2);

const LINE = 0.016; // its width

/** A line that goes through some points. Where "seen" is zero, it is not. */
export function thread(points: number) {
  const position = new THREE.Float32BufferAttribute(points * 6, 3);
  const color = new THREE.Float32BufferAttribute(points * 8, 4);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", position);
  geometry.setAttribute("color", color);
  geometry.setIndex(
    Array.from({ length: points - 1 }, (_, i) =>
      [0, 1, 2, 1, 3, 2].map((n) => n + i * 2),
    ).flat(),
  );
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  mesh.frustumCulled = false;
  return {
    mesh,
    follow(
      at: (i: number) => THREE.Vector3,
      { scale = 1, seen = () => 1 }: Follow = {},
    ) {
      const path = Array.from({ length: points }, (_, i) => at(i));
      path.forEach((point, i) => {
        const [a, b] = [path[Math.max(0, i - 1)], path[i + 1] ?? point];
        const turn = Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2;
        const [x, y] = [Math.cos(turn), Math.sin(turn)].map(
          (n) => (n * LINE * scale) / 2,
        );
        const alpha = seen(point);
        position.setXYZ(i * 2, point.x - x, point.y - y, point.z);
        position.setXYZ(i * 2 + 1, point.x + x, point.y + y, point.z);
        color.setXYZW(i * 2, 0.95, 0.97, 0.96, alpha);
        color.setXYZW(i * 2 + 1, 0.95, 0.97, 0.96, alpha);
      });
      position.needsUpdate = color.needsUpdate = true;
    },
  };
}
type Follow = { scale?: number; seen?: (point: THREE.Vector3) => number };
