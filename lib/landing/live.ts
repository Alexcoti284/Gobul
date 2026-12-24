// Runs the scene in the page: loads the models, follows the scroll and stops
// when nobody is looking. The page only loads this if the device can take it.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

import type { GestureName } from "@/lib/characters/gestures";
import { smooth } from "@/lib/characters/rig";

import type { ModelName } from "./actors";
import { LOW, START, type StageName } from "./layout";
import type { Page } from "./space";
import { createWorld, type View } from "./world";

// The first screen, and what waits under the water.
const surface: ModelName[] = ["boat", "gobul", "fishing-rod", "coast"];
const depths: ModelName[] = [
  "lure",
  "worm",
  "shoal",
  "kingfish",
  "board",
  "reef",
  "kelp",
  "pop",
  "chest",
  "cranc",
];

const PIXELS = 4.2e6; // the most to draw in each frame
const MARGIN = 80; // more canvas above and below, for fast scrolls

const greetings: [GestureName, number][] = [
  ["wave", 1],
  ["jump", 1],
  ["cheer", 3],
  ["love", 1],
];

async function load(names: ModelName[]) {
  const loader = new GLTFLoader();
  const files = await Promise.all(
    names.map((name) => loader.loadAsync(`/models/${name}.glb`)),
  );
  return Object.fromEntries(
    names.map((name, i) => [name, files[i].scene.children[0]]),
  );
}

/** The page has boxes with data-stage, data-sea and data-moon, and shows its
 *  still pictures until "onShow" says which part is alive. */
export async function run(
  root: HTMLElement,
  canvas: HTMLCanvasElement,
  { onShow, onFail }: { onShow: (all: boolean) => void; onFail: () => void },
) {
  const world = createWorld();
  // Without a real graphics card this throws, and the pictures stay.
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
    failIfMajorPerformanceCaveat: true,
  });
  renderer.setClearColor(0, 0);
  const leaving = new AbortController();
  const { signal } = leaving;
  let frame = 0;
  let sharpness = 1; // less than one when the device cannot keep up

  function stop() {
    leaving.abort();
    cancelAnimationFrame(frame);
    renderer.dispose();
  }

  // ---- What the page looks like ----
  let screen = 0; // height of the screen, without counting what the bars hide
  let page: Page;
  function measure() {
    const top = root.getBoundingClientRect().top;
    const rect = (element: Element) => {
      const { left, top: y, bottom, width } = element.getBoundingClientRect();
      return { left, top: y - top, bottom: bottom - top, width };
    };
    const sea = rect(root.querySelector("[data-sea]")!);
    const moon = rect(root.querySelector("[data-moon]")!);
    screen = canvas.clientHeight - MARGIN * 2;
    page = {
      width: root.clientWidth,
      height: screen,
      water: sea.top,
      ground: sea.bottom,
      bottom: root.clientHeight,
      boxes: Object.fromEntries(
        [...root.querySelectorAll<HTMLElement>("[data-stage]")].map((box) => [
          box.dataset.stage as StageName,
          rect(box),
        ]),
      ),
      words: [...root.querySelectorAll("[data-words]")].map(rect),
      // By day it is not there.
      moon: moon.width
        ? { x: moon.left + moon.width / 2, y: (moon.top + moon.bottom) / 2 }
        : undefined,
    };
    const [width, height] = [canvas.clientWidth, canvas.clientHeight];
    const most = Math.sqrt(PIXELS / (width * height));
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2, most) * sharpness);
    renderer.setSize(width, height, false);
    world.layout(page);
  }

  const dark = matchMedia("(prefers-color-scheme: dark)");
  const { documentElement } = document;
  const setMood = () => {
    const { theme } = documentElement.dataset;
    const isDark = theme === "auto" ? dark.matches : theme === "dark";
    world.setMood(isDark ? "dark" : "light");
  };
  setMood();
  const turnTheme = () => {
    setMood();
    measure();
  };
  dark.addEventListener("change", turnTheme, { signal });
  const themes = new MutationObserver(turnTheme);
  themes.observe(documentElement, { attributeFilter: ["data-theme"] });

  // What the mouse or a finger touches, also while it moves the page. With the
  // mouse, the point of view follows it a little.
  let pointer: { x: number; y: number } | undefined;
  let [aim, lean] = [0, 0];
  const feel = ({ clientX, clientY }: { clientX: number; clientY: number }) =>
    (pointer = { x: clientX, y: clientY });
  const leave = () => (pointer = undefined);
  const passive = { signal, passive: true };
  addEventListener("pointerdown", feel, passive);
  addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse") return;
      feel(event);
      aim = event.clientX / innerWidth - 0.5;
    },
    passive,
  );
  addEventListener("touchmove", ({ touches }) => feel(touches[0]), passive);
  addEventListener("touchend", leave, passive);
  addEventListener("touchcancel", leave, passive);
  documentElement.addEventListener("mouseleave", leave, passive);

  // ---- Each frame ----
  const scrolled = () => -root.getBoundingClientRect().top;
  /** What is seen now. At first the eye is just above the water, and then in
   *  the middle. */
  function look(): View {
    const height = canvas.clientHeight;
    const scroll = scrolled();
    const down = smooth(Math.min(1, Math.max(0, scroll) / (screen * 0.9)));
    const low = page.water - LOW * world.unit;
    return {
      left: 0,
      top: Math.max(0, Math.min(page.bottom - height, scroll - MARGIN)),
      width: page.width,
      height,
      eye: [
        page.width * (0.5 + lean * 0.09),
        low + (scroll + screen / 2 - low) * down,
      ],
      finger: pointer && { x: pointer.x, y: pointer.y + scroll },
    };
  }

  const start = performance.now();
  let last = start;
  let [frames, spent] = [0, 0];
  function draw(now: number) {
    frame = requestAnimationFrame(draw);
    const lapse = Math.min(100, now - last);
    last = now;
    lean += (aim - lean) * Math.min(1, lapse / 250);

    const view = look();
    world.seeChest(scrolled() + screen > page.ground + 40);
    canvas.style.transform = `translate3d(0, ${view.top}px, 0)`;
    world.update(START + (now - start) / 1000, view);
    world.render(renderer, view);
    adapt(lapse);
  }

  /** Draws fewer pixels if it goes slowly, and gives up if that is not enough. */
  function adapt(lapse: number) {
    spent += lapse;
    if (++frames < 50) return;
    const slow = spent / frames;
    [frames, spent] = [0, 0];
    if (slow > 42 && sharpness < 0.6) {
      stop();
      onFail();
    } else if (slow > 24 && sharpness > 0.55) {
      sharpness *= 0.8;
      measure();
    }
  }

  world.add(await load(surface));
  measure();
  const sizes = new ResizeObserver(measure);
  sizes.observe(root);
  sizes.observe(canvas);
  canvas.addEventListener(
    "webglcontextlost",
    () => {
      stop();
      onFail();
    },
    { signal },
  );
  // Goes on from the moment of the still pictures.
  world.greet("hello");
  world.update(START, look());
  const watcher = new IntersectionObserver(([{ isIntersecting }]) => {
    cancelAnimationFrame(frame);
    last = performance.now();
    if (isIntersecting) frame = requestAnimationFrame(draw);
  });
  watcher.observe(root);
  signal.addEventListener("abort", () => {
    for (const observer of [sizes, themes, watcher]) observer.disconnect();
  });
  onShow(false);

  void load(depths).then((models) => {
    if (signal.aborted) return;
    world.add(models);
    onShow(true);
  }, onFail);

  let greeted = 0;
  return {
    stop,
    greet() {
      const [gesture, times] = greetings[greeted++ % greetings.length];
      world.greet(gesture, times);
      world.shake();
    },
  };
}
export type Live = Awaited<ReturnType<typeof run>>;
