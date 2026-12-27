import { prefersStill } from "@/lib/motion";

import {
  asDrawn,
  lookAt,
  mixPoses,
  poseAt,
  type Move,
  type Pose,
} from "./move";
import { readPath, shake, splitLine, writePath, type Line } from "./path";

// Animation as it was made on paper. Nothing is turned or scaled as a piece:
// every line is drawn again in its new place, twelve times a second, or
// twenty-four when something goes fast. That is why the line keeps its width,
// arms bend, and what hangs arrives late.

const TWO = 1 / 12; // seconds that a drawing usually lasts
const FAR = 7; // what has moved this much does not wait for the next one
const TAKES = 3; // times that each line was drawn, which gives it a pulse
const TAKE = 0.25; // seconds that each one lasts
const PULSE = 0.75; // how much a line shakes, out of 256: hardly noticeable
const BLEND = 0.16; // seconds to go from a gesture that is cut short to the next

type Joint = {
  element: SVGElement;
  name: string;
  parent?: Joint;
  x: number; // around where it moves
  y: number;
  reach: number; // to its furthest point
  far: number; // the direction of its far end, in radians
  loose: number;
  gaze: number;
  hangs?: string;
  rest: Pose;
  pose: Pose;
  from: Pose; // where it was when the gesture changed
  drawn: Pose; // in the last drawing
  swing: number; // what it is behind, in radians
  speed: number; // of the swing
  eye: { x: number; y: number }; // where it looks
  last?: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    a: number;
    va: number;
  };
};

type Stroke = {
  element: SVGPathElement;
  d: string;
  shape?: string; // the place it is a Shape of
  usual: string;
  keys: Record<string, Line[][]>; // each drawing, as many times as takes
  now?: Line[]; // a Shape on its way, and where it was when the gesture changed
  from?: Line[];
  joints: Joint[]; // from the closest one to the whole drawing
  looks: SVGElement[]; // the drawings that take turns and it belongs to
  back?: DOMMatrix; // to its own coordinates
};

const finger = { x: 0, y: 0, at: -Infinity };
if (typeof window !== "undefined") {
  const follow = ({ clientX, clientY }: PointerEvent) => {
    finger.x = clientX;
    finger.y = clientY;
    finger.at = performance.now();
  };
  addEventListener("pointermove", follow, { passive: true });
  addEventListener("pointerdown", follow, { passive: true });
}

/** Where a joint takes a point. */
function carry(joint: Joint, x: number, y: number): [number, number] {
  const { pose, swing } = joint;
  const [fromX, fromY] = [x - joint.x, y - joint.y];
  const bend = (pose.b * Math.PI) / 180 + swing * 0.85;
  const angle =
    (pose.r * Math.PI) / 180 +
    swing * 0.3 +
    bend * Math.min(1.2, Math.hypot(fromX, fromY) / joint.reach);
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const [dx, dy] = [fromX * pose.sx, fromY * pose.sy];
  return [
    joint.x + pose.x + dx * cos - dy * sin,
    joint.y + pose.y + dx * sin + dy * cos,
  ];
}

const mixLines = (a: Line[], b: Line[], t: number) =>
  t === 1
    ? b
    : a.map(({ points, isClosed }, i) => ({
        points: points.map((value, k) => value + (b[i].points[k] - value) * t),
        isClosed,
      }));

export function makePuppet(svg: SVGSVGElement) {
  const joints = new Map<Element, Joint>();
  const places = new Map<Element, DOMMatrix>([[svg, new DOMMatrix()]]);
  const looks = [...svg.querySelectorAll<SVGElement>("[data-look]")].filter(
    (element) => element.ownerSVGElement === svg,
  );

  /** What the drawing itself moves, like a claw that is used twice. */
  function placeOf(element: SVGGraphicsElement): DOMMatrix {
    let place = places.get(element);
    if (place) return place;
    place = placeOf(element.parentElement as unknown as SVGGraphicsElement);
    for (const { matrix } of element.transform.baseVal)
      place = place.multiply(matrix);
    places.set(element, place);
    return place;
  }

  function jointOf(element: SVGGraphicsElement): Joint {
    const known = joints.get(element);
    if (known) return known;
    const { part, at, loose, gaze, hangs, hidden } = element.dataset;
    const [atX, atY] = at!.split(" ").map(Number);
    const { x, y } = placeOf(element).transformPoint({ x: atX, y: atY });
    const above =
      element.parentElement!.closest<SVGGraphicsElement>("[data-part]");
    const rest = hidden ? { ...asDrawn, o: 0 } : asDrawn;
    const joint: Joint = {
      element,
      name: part!,
      parent: above ? jointOf(above) : undefined,
      x,
      y,
      reach: 1,
      far: 0,
      loose: Number(loose ?? 0),
      gaze: Number(gaze ?? 0),
      hangs,
      rest,
      pose: rest,
      from: rest,
      drawn: rest,
      swing: 0,
      speed: 0,
      eye: { x: 0, y: 0 },
    };
    joints.set(element, joint);
    return joint;
  }

  const strokes: Stroke[] = [];
  for (const element of svg.querySelectorAll("path")) {
    if (element.ownerSVGElement !== svg) continue;
    const { shape, usual = "", keys } = element.dataset;
    const d = element.getAttribute("d")!;
    const stroke: Stroke = {
      element,
      d,
      shape,
      usual,
      keys: {},
      joints: [],
      looks: [],
    };
    for (
      let node: SVGGraphicsElement = element;
      node !== svg;
      node = node.parentElement as unknown as SVGGraphicsElement
    ) {
      if (node.dataset.part) stroke.joints.push(jointOf(node));
      if (node.dataset.look) stroke.looks.push(node);
    }
    const place = placeOf(element);
    if (!place.isIdentity) stroke.back = place.inverse();

    const drawings: Record<string, string> = keys
      ? JSON.parse(keys)
      : { [usual]: d };
    for (const [name, drawing] of Object.entries(drawings)) {
      const lines = readPath(drawing);
      for (const { points } of lines)
        for (let i = 0; i < points.length; i += 2) {
          const [x, y] = [points[i], points[i + 1]];
          points[i] = place.a * x + place.c * y + place.e;
          points[i + 1] = place.b * x + place.d * y + place.f;
        }
      // The drawings of a Shape have to keep the same curves.
      const short = keys ? lines : lines.map((line) => splitLine(line, 30));
      stroke.keys[name] = Array.from({ length: TAKES }, (_, take) =>
        short.map((line) => shake(line, take, PULSE)),
      );
    }
    strokes.push(stroke);
  }

  for (const joint of joints.values()) {
    let [sumX, sumY] = [0, 0];
    for (const { joints: own, keys, usual } of strokes) {
      if (!own.includes(joint)) continue;
      for (const { points } of keys[usual][0])
        for (let i = 0; i < points.length; i += 2) {
          const [dx, dy] = [points[i] - joint.x, points[i + 1] - joint.y];
          joint.reach = Math.max(joint.reach, Math.hypot(dx, dy));
          sumX += dx;
          sumY += dy;
        }
    }
    joint.far = Math.atan2(sumY, sumX);
  }

  let gestures: Iterator<Move> | undefined;
  let move: Move | undefined;
  let time = 0; // of the gesture
  let blend = 1; // from the one before
  let clock = 0; // of everything
  let since = Infinity; // the last drawing
  let box = { left: 0, top: 0, width: 1, at: -Infinity };

  const moment = () =>
    move!.loops ? time % move!.seconds : Math.min(time, move!.seconds);

  /** Everything in its place at this moment. */
  function arrange() {
    const { seconds, parts = {}, looks: places = {} } = move!;
    const now = moment();
    for (const joint of joints.values()) {
      const track = parts[joint.name];
      const next = track ? poseAt(track, now, seconds, joint.rest) : joint.rest;
      joint.pose = blend < 1 ? mixPoses(joint.from, next, blend) : next;
    }
    for (const joint of joints.values()) {
      if (!joint.hangs) continue;
      for (const held of joints.values()) {
        if (held.name !== joint.hangs) continue;
        const [x, y] = carry(held, joint.x, joint.y);
        const { pose } = joint;
        joint.pose = {
          ...pose,
          x: pose.x + x - joint.x,
          y: pose.y + y - joint.y,
        };
      }
    }
    for (const element of looks) {
      const { look, name, usual } = element.dataset;
      const isShown = lookAt(places[look!], usual!, now).to === name;
      if (isShown === (element.style.display === "none")) {
        element.style.display = isShown ? "" : "none";
        since = Infinity;
      }
    }
  }

  /** The eyes go after the mouse, when there is nothing else to do. */
  function gaze(joint: Joint) {
    let [toX, toY] = [0, 0];
    const isFree = !move!.parts?.[joint.name];
    if (isFree && performance.now() - finger.at < 4000) {
      if (clock - box.at > 0.4) {
        const { left, top, width } = svg.getBoundingClientRect();
        box = { left, top, width, at: clock };
      }
      const { x, y, width } = svg.viewBox.baseVal;
      const scale = box.width / width;
      const dx = finger.x - box.left - (joint.x - x) * scale;
      const dy = finger.y - box.top - (joint.y - y) * scale;
      const away = Math.hypot(dx, dy);
      if (away < 700) {
        const far = joint.gaze * Math.min(1, away / 60);
        [toX, toY] = [(dx / away) * far || 0, (dy / away) * far * 0.8 || 0];
      }
    }
    const { eye, pose } = joint;
    eye.x += (toX - eye.x) * 0.35;
    eye.y += (toY - eye.y) * 0.35;
    joint.pose = { ...pose, x: pose.x + eye.x, y: pose.y + eye.y };
  }

  /** What hangs keeps going when the rest stops. */
  function hang(joint: Joint, seconds: number) {
    let [x, y] = [joint.x + joint.pose.x, joint.y + joint.pose.y];
    let a = joint.pose.r;
    for (let above = joint.parent; above; above = above.parent) {
      [x, y] = carry(above, x, y);
      a += above.pose.r + above.pose.b;
    }
    a *= Math.PI / 180;
    const { last } = joint;
    const [vx, vy, va] = last
      ? [(x - last.x) / seconds, (y - last.y) / seconds, (a - last.a) / seconds]
      : [0, 0, 0];
    joint.last = { x, y, vx, vy, a, va };
    if (!last) return;

    const far = joint.far + a + joint.swing;
    const [ax, ay] = [(vx - last.vx) / seconds, (vy - last.vy) / seconds];
    const push =
      ((Math.sin(far) * ax - Math.cos(far) * ay) / Math.max(40, joint.reach) -
        ((va - last.va) / seconds) * 0.6) *
      joint.loose;
    for (let i = 0; i < 4; i++) {
      const pull = -260 * joint.swing - 9 * joint.speed;
      joint.speed += ((pull + push) * seconds) / 4;
      joint.swing += (joint.speed * seconds) / 4;
    }
    joint.swing = Math.max(-0.7, Math.min(0.7, joint.swing));
    if (Math.abs(joint.swing) < 1e-3 && Math.abs(joint.speed) < 1e-2)
      joint.swing = joint.speed = 0;
  }

  function hasMovedFar() {
    for (const { pose, drawn, reach } of joints.values()) {
      const turned =
        Math.abs(pose.r - drawn.r) + Math.abs(pose.b - drawn.b) / 2;
      const moved =
        Math.abs(pose.x - drawn.x) +
        Math.abs(pose.y - drawn.y) +
        (turned * reach) / 57 +
        Math.abs(pose.sy - drawn.sy) * reach;
      if (moved > FAR) return true;
    }
    return false;
  }

  function draw() {
    since = 0;
    const take = Math.floor(clock / TAKE) % TAKES;
    for (const joint of joints.values()) {
      const { element, pose, drawn } = joint;
      if (pose.o !== drawn.o)
        element.style.opacity = String(Math.round(pose.o * 100) / 100);
      joint.drawn = pose;
    }
    for (const stroke of strokes) {
      const { shape, usual, keys, back } = stroke;
      if (stroke.looks.some(({ style }) => style.display === "none")) continue;
      if (stroke.joints.some(({ pose }) => pose.o === 0)) continue;
      let lines = keys[usual][take];
      if (shape) {
        const { from, to, t } = lookAt(move!.looks?.[shape], usual, moment());
        lines = mixLines(keys[from][take], keys[to][take], t);
        if (stroke.from) lines = mixLines(stroke.from, lines, blend);
        stroke.now = lines;
      }
      const moving = stroke.joints.filter(
        ({ pose, swing }) => pose !== asDrawn || swing,
      );
      const moved = lines.map(({ points, isClosed }) => {
        const own = new Array<number>(points.length);
        for (let i = 0; i < points.length; i += 2) {
          let [x, y] = [points[i], points[i + 1]];
          for (const joint of moving) [x, y] = carry(joint, x, y);
          own[i] = back ? back.a * x + back.c * y + back.e : x;
          own[i + 1] = back ? back.b * x + back.d * y + back.f : y;
        }
        return { points: own, isClosed };
      });
      stroke.element.setAttribute("d", writePath(moved));
    }
  }

  function change(next: Move) {
    for (const joint of joints.values()) joint.from = joint.pose;
    for (const stroke of strokes) stroke.from = stroke.now;
    move = next;
    time = 0;
    blend = 0;
  }

  return {
    /** One gesture after another, from now on. */
    play(next: Iterator<Move>) {
      gestures = next;
      change(gestures.next().value);
    },
    step(seconds: number) {
      if (!move) return;
      clock += seconds;
      since += seconds;
      time += seconds;
      blend = Math.min(1, blend + seconds / BLEND);
      arrange();
      for (const joint of joints.values()) {
        if (joint.gaze) gaze(joint);
        if (joint.loose) hang(joint, seconds);
      }
      if (since > TWO - 0.01 || hasMovedFar()) draw();
      if (time >= move.seconds && !move.loops) {
        const { value } = gestures!.next();
        if (value) change(value);
      }
    },
    /** Only the drawing of the gesture that says the most. */
    hold() {
      time = move!.still;
      blend = 1;
      arrange();
      draw();
    },
    /** Leaves everything as the component drew it. */
    remove() {
      move = undefined;
      for (const { element, d } of strokes) element.setAttribute("d", d);
      for (const { element, rest } of joints.values())
        element.style.opacity = rest.o ? "" : "0";
      for (const { style, dataset } of looks)
        style.display = dataset.name === dataset.usual ? "" : "none";
    },
  };
}

export type Puppet = ReturnType<typeof makePuppet>;

const awake = new Set<Puppet>();
let isTicking = false;
let last = 0;

function tick() {
  const now = performance.now();
  const seconds = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (seconds > 0 && !prefersStill())
    for (const puppet of awake) puppet.step(seconds);
  isTicking = awake.size > 0;
  if (!isTicking) return;
  // A timer, because asking for a frame makes the browser prepare it even when
  // nothing has been drawn. In a hidden tab no frame comes until it is seen.
  if (document.hidden) requestAnimationFrame(tick);
  else setTimeout(tick, TWO * 500);
}

function wake(puppet: Puppet) {
  awake.add(puppet);
  if (isTicking) return;
  isTicking = true;
  last = performance.now();
  requestAnimationFrame(tick);
}

/** A drawing that moves, but only while it is on the screen. */
export function bringToLife(svg: SVGSVGElement): Puppet {
  const puppet = makePuppet(svg);
  const observer = new IntersectionObserver(([{ isIntersecting }]) => {
    if (isIntersecting) wake(puppet);
    else awake.delete(puppet);
  });
  observer.observe(svg);
  return {
    ...puppet,
    remove() {
      observer.disconnect();
      awake.delete(puppet);
      puppet.remove();
    },
  };
}
