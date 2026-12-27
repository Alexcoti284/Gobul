import { deep, every, line, oval, shape } from "./draw";

// What goes round the picture of a profile. The picture is the circle of radius
// 39 in the middle of a square of 100, and the frame covers its edge.
const inner = 38.6;
const outer = 48.5;
const middle = (inner + outer) / 2;
const thin = 2.4;

const round = (value: number) => Math.round(value * 100) / 100;

/** The point at this angle, in degrees from the top. */
const point = (angle: number, r: number) => {
  const turn = ((angle - 90) * Math.PI) / 180;
  return [
    round(50 + r * Math.cos(turn)),
    round(50 + r * Math.sin(turn)),
  ] as const;
};
const to = (angle: number, r: number) => point(angle, r).join(" ");

const around = (count: number, draw: (angle: number, i: number) => string) =>
  Array.from({ length: count }, (_, i) => draw((360 / count) * i, i)).join("");

const ring = (colour: string, end = outer) =>
  `<path fill="${colour}" fill-rule="evenodd" stroke="${deep}" stroke-width="${thin}" d="${oval(50, 50, end)}${oval(50, 50, inner)}"/>`;

export const frames = {
  rope: () =>
    ring("#e3c48d") +
    around(24, (angle) =>
      line(
        `M${to(angle - 4, outer - 1)}Q${to(angle + 5, middle + 1)} ${to(angle + 4, inner + 1)}`,
        deep,
        1.7,
      ),
    ),

  lifebuoy: () =>
    ring("#ffffff") +
    around(4, (angle) => {
      const [start, end] = [angle + 25, angle + 65];
      return shape(
        `M${to(start, outer)}A${outer} ${outer} 0 0 1 ${to(end, outer)}L${to(end, inner)}A${inner} ${inner} 0 0 0 ${to(start, inner)}Z`,
        "#e67a5e",
        thin,
      );
    }),

  porthole: () =>
    ring("#eebc56") +
    around(8, (angle) => line(`M${to(angle + 22.5, middle)}h.01`, deep, 4.2)),

  pearls: () =>
    around(20, (angle, i) =>
      shape(
        oval(...point(angle, middle), 6),
        i % 5 ? "#ffffff" : "#b2dedd",
        thin,
      ),
    ),

  // Two branches that climb from the bottom.
  seaweed: () =>
    [1, -1]
      .flatMap((side) =>
        every(180, 34, 9).map((angle, i) => {
          const lean = i % 2 ? 3 : -3;
          const leaf = (along: number, r: number) =>
            to(side * (angle - along), middle + r);
          return shape(
            `M${leaf(0, 0)}C${leaf(6, lean + 7)} ${leaf(18, lean + 6)} ${leaf(27, lean)}C${leaf(18, lean - 6)} ${leaf(6, lean - 7)} ${leaf(0, 0)}Z`,
            i % 2 ? "#84bd72" : "#5da06a",
            thin,
          );
        }),
      )
      .join(""),

  scales: () =>
    around(22, (angle) =>
      shape(oval(...point(angle, 43), 5.5), "#21797f", thin),
    ) + ring("#36abae", 44),
};
