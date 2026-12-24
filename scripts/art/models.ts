// The models of other people in models/, painted with the colours of the app.
// Authors and licences are in data/credits.ts.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

import fishingRod from "../../models/fishing-rod.glb";
import kingfish from "../../models/kingfish.glb";
import lure from "../../models/lure.glb";
import trout from "../../models/trout.glb";
import worm from "../../models/worm.glb";
import { mix, randomFrom, Shape } from "./kit";

type Face = {
  center: THREE.Vector3; // from 0 to 1 inside the bounds of the model
  normal: THREE.Vector3;
  material: string;
  color: THREE.Color; // the one of the author
};

/** Reads a model as loose triangles and paints each one. */
async function read(
  url: string,
  place: (shape: Shape) => void,
  paint: (face: Face) => string,
) {
  const buffer = await (await fetch(url)).arrayBuffer();
  const { scene } = await new GLTFLoader().parseAsync(buffer, "");
  scene.updateMatrixWorld(true);
  const shape = new Shape();
  const own: { material: string; color: THREE.Color }[] = [];
  scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    const geometry = object.geometry.index
      ? object.geometry.toNonIndexed()
      : object.geometry;
    const position = geometry.getAttribute("position");
    const uv = geometry.getAttribute("uv");
    const material = object.material as THREE.MeshStandardMaterial;
    const sample = material.map ? pixelsOf(material.map) : undefined;
    for (let i = 0; i < position.count; i++) {
      shape.points.push(
        new THREE.Vector3()
          .fromBufferAttribute(position, i)
          .applyMatrix4(object.matrixWorld),
      );
      if (i % 3 === 0)
        own.push({
          material: material.name,
          color: sample
            ? sample(
                (uv.getX(i) + uv.getX(i + 1) + uv.getX(i + 2)) / 3,
                (uv.getY(i) + uv.getY(i + 1) + uv.getY(i + 2)) / 3,
              )
            : material.color,
        });
    }
  });
  place(shape);
  const bounds = new THREE.Box3().setFromPoints(shape.points);
  const size = bounds.getSize(new THREE.Vector3());
  let i = 0;
  return shape.paint((center, normal) => {
    const face = own[i++];
    return paint({
      ...face,
      normal,
      center: center.clone().sub(bounds.min).divide(size),
    });
  }, 0.045);
}

function pixelsOf(texture: THREE.Texture) {
  const image = texture.image as ImageBitmap;
  const canvas = document.createElement("canvas");
  canvas.width = image.width;
  canvas.height = image.height;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.drawImage(image, 0, 0);
  return (u: number, v: number) => {
    const wrap = (n: number) => ((n % 1) + 1) % 1;
    const [r, g, b] = context.getImageData(
      Math.min(image.width - 1, Math.floor(wrap(u) * image.width)),
      Math.min(image.height - 1, Math.floor(wrap(v) * image.height)),
      1,
      1,
    ).data;
    return new THREE.Color().setRGB(
      r / 255,
      g / 255,
      b / 255,
      THREE.SRGBColorSpace,
    );
  };
}

/** Puts the middle at zero and makes it this long along its longest side. */
function fit(shape: Shape, length: number) {
  const bounds = new THREE.Box3().setFromPoints(shape.points);
  const center = bounds.getCenter(new THREE.Vector3());
  const size = bounds.getSize(new THREE.Vector3());
  shape
    .move(-center.x, -center.y, -center.z)
    .scale(length / Math.max(...size.toArray()));
}

const lightness = (color: THREE.Color) => color.getHSL({ h: 0, s: 0, l: 0 }).l;

/** Stands on its handle and points up. */
export const rodModel = () =>
  read(
    fishingRod,
    (shape) => {
      fit(shape, 1);
      const low = Math.min(...shape.points.map((point) => point.y));
      // Thicker than the real one, or it would vanish in small sizes.
      shape.move(0, -low, 0).scale(2.1, 1, 2.1);
    },
    ({ material, center }) => {
      if (material === "Black") return center.y < 0.155 ? "#c99b66" : "#d9735f";
      return center.y < 0.19 ? "#7c95a3" : mix("#3d5a6b", "#6f8b9a", center.y);
    },
  );

/** Looks to the left and lies along x, like every fish here. */
export const kingfishModel = () =>
  read(
    kingfish,
    (shape) => {
      shape.turn(0, -90);
      fit(shape, 2);
    },
    ({ color, center, normal }) => {
      const l = lightness(color);
      if (l < 0.09 && center.x < 0.2 && center.y > 0.4) return "#1c2c36";
      const back = mix("#33596b", "#5d8a96", normal.y * 0.6 + 0.3);
      const side = mix("#9fb9bd", "#e3ebe6", l * 1.2);
      return l < 0.3 ? back : side;
    },
  );

export const troutModel = () => {
  const random = randomFrom(11);
  return read(
    trout,
    (shape) => {
      shape.turn(0, 90);
      fit(shape, 2);
    },
    ({ material, normal }) => {
      const spot = random();
      if (material === "White") return "#f3efe0";
      if (material === "Black") return "#1f2a30";
      if (material === "Green")
        return spot < 0.16
          ? "#4d5239"
          : mix("#6f7650", "#8e9162", normal.y * 0.5 + 0.5);
      if (material === "Orange")
        return spot < 0.09
          ? "#c4694d"
          : mix("#b08c52", "#c9a76a", normal.y + 0.4);
      return mix("#dcc79c", "#efe2c3", normal.y * 0.5 + 0.5);
    },
  );
};

/** Hangs from its nose, with the hook at the end. */
export const lureModel = () =>
  read(
    lure,
    (shape) => {
      shape.turn(0, 0, -90);
      fit(shape, 1);
      const high = Math.max(...shape.points.map((point) => point.y));
      shape.move(0, -high, 0);
    },
    ({ material, normal }) =>
      ({
        Lure_Red: mix("#c4553f", "#e27a5f", normal.x * -0.5 + 0.5),
        Lure_Grey: mix("#cfd8d4", "#f2f3ea", normal.x * -0.5 + 0.5),
        Metal: "#7f949f",
        Black: "#1c2a33",
      })[material] ?? "#ffffff",
  );

export const wormModel = () =>
  read(
    worm,
    (shape) => fit(shape, 1),
    ({ material, normal }) =>
      material === "Black"
        ? "#2b2430"
        : mix("#a9636a", "#dc9a92", normal.y * 0.5 + 0.55),
  );
