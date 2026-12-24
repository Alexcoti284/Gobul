// The light and the camera that every drawing shares.
import * as THREE from "three";

export function lights() {
  const group = new THREE.Group();
  const sky = new THREE.HemisphereLight("#f0f9f9", "#a39bab", 2.45);
  const sun = new THREE.DirectionalLight("#fff2df", 1.7);
  sun.position.set(-2.6, 3.4, 6);
  // From behind, so the shape stands out over dark backgrounds too.
  const rim = new THREE.DirectionalLight("#cfeef7", 1.3);
  rim.position.set(3.5, 3.2, -4);
  group.add(sky, sun, rim);
  return group;
}

export function createRenderer(width: number, height: number) {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(1);
  renderer.setSize(width, height);
  renderer.setClearColor(0x000000, 0);
  return renderer;
}

/** Looks at the point "at" from an angle, with "size" units of height. */
export function lookAt(
  size: number,
  at: [number, number, number],
  { side = 0, above = 12, fov = 18, ratio = 1 } = {},
) {
  const camera = new THREE.PerspectiveCamera(fov, ratio, 0.1, 500);
  const distance = size / 2 / Math.tan((fov * Math.PI) / 360);
  const [a, b] = [(side * Math.PI) / 180, (above * Math.PI) / 180];
  camera.position.set(
    at[0] + Math.sin(a) * Math.cos(b) * distance,
    at[1] + Math.sin(b) * distance,
    at[2] + Math.cos(a) * Math.cos(b) * distance,
  );
  camera.lookAt(...at);
  camera.updateMatrixWorld();
  return camera;
}
