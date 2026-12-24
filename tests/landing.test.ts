// Puts the scene of the home page together without a browser. It looks for the
// parts of its models by name, so a model that is drawn again could break it.
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { expect, it } from "vitest";

import type { Page } from "@/lib/landing/space";
import { createWorld, type View } from "@/lib/landing/world";

const [width, height] = [1280, 800];
const page: Page = {
  width,
  height,
  water: 620,
  ground: 5600,
  bottom: 5800,
  boxes: {
    cape: { left: 60, top: 460, width: 240 },
    boat: { left: 340, top: 120, width: 600 },
    lure: { left: 100, top: 1100, width: 440 },
    worm: { left: 700, top: 1900, width: 440 },
    board: { left: 100, top: 2700, width: 440 },
    spot: { left: 100, top: 3500, width: 520 },
    chest: { left: 640, top: 5000, width: 480 },
  },
  words: [{ left: 640, top: 1200, width: 480, bottom: 1500 }],
  moon: { x: 1000, y: 160 },
};

async function load(file: string) {
  const { buffer } = new Uint8Array(await readFile(`public/models/${file}`));
  const { scene } = await new GLTFLoader().parseAsync(buffer, "");
  return [path.parse(file).name, scene.children[0]] as const;
}

it("moves every part of the landing without losing any", async () => {
  const models = await Promise.all((await readdir("public/models")).map(load));
  let scene!: THREE.Scene;
  const renderer = {
    domElement: { height },
    getSize: (size: THREE.Vector2) => size.set(width, height),
    render: (drawn: THREE.Scene) => (scene = drawn),
    clear() {},
    setScissor() {},
    setScissorTest() {},
  } as unknown as THREE.WebGLRenderer;

  const world = createWorld();
  world.layout(page);
  world.setMood("dark");
  world.add(Object.fromEntries(models));
  world.greet("hello");

  // Down to the bottom, where the chest opens.
  for (let t = 0; t <= 25; t += 0.5) {
    const top = t * 200;
    const view: View = {
      left: 0,
      top,
      width,
      height,
      eye: [width / 2, top + height / 2],
      // A finger that comes and goes.
      finger: t % 6 < 4 ? { x: 200 + t * 30, y: top + 400 } : undefined,
    };
    world.seeChest(t > 20);
    world.update(t, view);
    world.render(renderer, view);
    scene.updateMatrixWorld(true);
    scene.traverse((node) => {
      const numbers = [...node.matrixWorld.elements];
      if (node instanceof THREE.Mesh)
        numbers.push(...node.geometry.getAttribute("position").array);
      if (!numbers.every(Number.isFinite))
        expect.fail(`"${node.name || node.type}" got lost at ${t} s`);
    });
  }
  expect(scene.getObjectByName("lid")!.rotation.x).not.toBe(0);
});
