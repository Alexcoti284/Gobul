// Plane geometry for the photo measurement. No dependencies: the page and the
// OpenCV worker both use it.

export type Point = { x: number; y: number };
export type Quad = [Point, Point, Point, Point];
export type Size = { width: number; height: number }; // mm

// The 3×3 matrix that turns a point of the photo into millimetres on the plane
// where the reference lies. It undoes the perspective.
export function planeFrom(corners: Quad, { width, height }: Size) {
  const plane: Quad = [
    { x: 0, y: 0 },
    { x: width, y: 0 },
    { x: width, y: height },
    { x: 0, y: height },
  ];
  // Two equations per corner, eight unknowns (the ninth is 1).
  const rows = corners.flatMap(({ x, y }, i) => {
    const { x: u, y: v } = plane[i];
    return [
      [x, y, 1, 0, 0, 0, -u * x, -u * y, u],
      [0, 0, 0, x, y, 1, -v * x, -v * y, v],
    ];
  });

  // Gauss-Jordan with partial pivoting.
  for (let column = 0; column < 8; column++) {
    let pivot = column;
    for (let row = column + 1; row < 8; row++) {
      if (Math.abs(rows[row][column]) > Math.abs(rows[pivot][column])) {
        pivot = row;
      }
    }
    [rows[column], rows[pivot]] = [rows[pivot], rows[column]];
    for (let row = 0; row < 8; row++) {
      if (row === column) continue;
      const factor = rows[row][column] / rows[column][column];
      for (let k = column; k < 9; k++) rows[row][k] -= factor * rows[column][k];
    }
  }
  return [...rows.map((row, i) => row[8] / row[i]), 1];
}

export function toPlane(h: number[], { x, y }: Point): Point {
  const w = h[6] * x + h[7] * y + h[8];
  return {
    x: (h[0] * x + h[1] * y + h[2]) / w,
    y: (h[3] * x + h[4] * y + h[5]) / w,
  };
}

export function distance(a: Point, b: Point) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

// Millimetres between two points of the photo.
export function measure(corners: Quad, size: Size, a: Point, b: Point) {
  const h = planeFrom(corners, size);
  return distance(toPlane(h, a), toPlane(h, b));
}

// How far off that length may be (95 % of the times) if each corner of the
// reference is `noise` pixels away from its real place.
export function marginOf(
  corners: Quad,
  size: Size,
  a: Point,
  b: Point,
  noise: number,
) {
  const length = measure(corners, size, a, b);
  let sum = 0;
  for (let i = 0; i < 4; i++) {
    for (const [dx, dy] of [
      [noise, 0],
      [0, noise],
    ]) {
      const moved = [...corners] as Quad;
      moved[i] = { x: corners[i].x + dx, y: corners[i].y + dy };
      sum += (measure(moved, size, a, b) - length) ** 2;
    }
  }
  return 2 * Math.sqrt(sum);
}

// What the reference would look like with a normal phone camera (26 mm
// equivalent) that took this photo: the ratio of its sides, how far they are
// from a right angle (cosine) and how tilted the camera was (radians).
export function viewOf(corners: Quad, photo: Size) {
  const focal = (26 / 43.27) * Math.hypot(photo.width, photo.height);
  const h = planeFrom(corners, { width: 1, height: 1 });
  // The inverse goes from the plane to the photo. Its first two columns are
  // the directions of the sides as the camera sees them.
  const side = (x: number, y: number, z: number) => [
    (x - (photo.width / 2) * z) / focal,
    (y - (photo.height / 2) * z) / focal,
    z,
  ];
  const u = side(
    h[4] * h[8] - h[5] * h[7],
    h[5] * h[6] - h[3] * h[8],
    h[3] * h[7] - h[4] * h[6],
  );
  const v = side(
    h[2] * h[7] - h[1] * h[8],
    h[0] * h[8] - h[2] * h[6],
    h[1] * h[6] - h[0] * h[7],
  );
  const [lu, lv] = [Math.hypot(...u), Math.hypot(...v)];
  const normal = u[0] * v[1] - u[1] * v[0];
  const skew = (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / (lu * lv);
  return {
    ratio: lu / lv,
    skew,
    tilt: Math.acos(Math.min(1, Math.abs(normal) / (lu * lv))),
  };
}
