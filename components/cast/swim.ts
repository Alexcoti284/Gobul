import { beat, type Move } from "../ink/move";

// All the species have some of these parts: a tail or a skirt, a fin or arms.
export const swim: Move = {
  seconds: 3.2,
  still: 0,
  parts: {
    fish: "0, 0.8 y-3 r1 b1.5, 1.6 b-1, 2.4 y3 r-1 b1.5, 3.2",
    eel: "0, 0.8 b13 y-2, 1.6, 2.4 b-13 y2, 3.2",
    tail: beat(3.2, 0.4, "sx0.7", "sx1.04"),
    skirt: beat(3.2, 0.4, "sy0.86", "sy1.03"),
    fin: beat(3.2, 0.4, "r-16", "r12"),
    left: "0, 0.8 b9, 1.6 b-5, 2.4 b9, 3.2",
    right: "0, 0.8 b-9, 1.6 b5, 2.4 b-9, 3.2",
  },
  looks: { eye: "2.2 shut, 2.35 open" },
};

// Something has startled it.
export const dash: Move = {
  seconds: 1.7,
  still: 0,
  parts: {
    fish: "0, 0.22 x9 sx0.93 sy1.05, 0.5 x-22 sx1.07 sy0.95 out, 0.9 x-20 b2, 1.7",
    eel: "0, 0.22 x7 b10, 0.5 x-14 b-22 out, 0.8 x-12 b20, 1.1 x-8 b-10, 1.7",
    tail: beat(1.4, 0.11, "sx0.55", "sx1.08"),
    skirt: beat(1.4, 0.14, "sy0.7", "sy1.05"),
    fin: beat(1.4, 0.13, "r-26", "r20"),
    left: "0, 0.22 b-14, 0.5 b26 out, 1 b14, 1.7",
    right: "0, 0.22 b14, 0.5 b-26 out, 1 b-14, 1.7",
  },
  looks: { eye: "0.1 shut, 0.22 open" },
};
