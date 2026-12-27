import {
  at,
  boat,
  bubbles,
  chance,
  cloud,
  deep,
  every,
  fish,
  flat,
  gull,
  hills,
  house,
  jellyfish,
  lighthouse,
  line,
  oval,
  pine,
  poplar,
  reeds,
  shape,
  sky,
  spread,
  star,
  waves,
  weed,
} from "./draw";

// What goes behind a profile. Each one is wider than any window and joins with
// itself. A phone only shows the middle, so what matters is there; the picture
// covers the bottom on the left, and whoever stands on it, the right.
export const banners = {
  calm: () =>
    sky("#cfe7ee") +
    flat(oval(1330, 66, 32), "#f8dd9e") +
    spread([90, 520, 980, 1520, 1930, 2290], (x, i) =>
      cloud(x, 72 - (i % 2) * 24, 0.8 + chance(i, 3) * 0.4),
    ) +
    spread([330, 760, 1090, 1720, 2110], (x, i) => gull(x, 46 + (i % 3) * 16)) +
    waves(146, 4, 24, "#a9dcdb") +
    boat(420, 150, 0.6) +
    boat(2010, 150, 0.6) +
    boat(1200, 152, 1.05) +
    waves(174, 7, 20, "#6fc0c6", { seed: 2 }) +
    waves(208, 8, 15, "#36abae", { seed: 4, inked: true }),

  stream: () =>
    sky("#d9ecf0") +
    spread([260, 830, 1390, 2060], (x, i) => cloud(x, 56 + (i % 2) * 18, 0.8)) +
    hills(160, 60, 5, "#b9d3b0") +
    hills(184, 34, 8, "#93b98c", 3) +
    spread(
      [
        60, 112, 168, 610, 668, 1052, 1104, 1160, 1330, 1384, 1700, 1756, 1812,
        2290,
      ],
      (x, i) => poplar(x, 184, 0.86 + chance(i, 5) * 0.34),
    ) +
    waves(192, 4, 20, "#7cc4cf", { seed: 2, inked: true }) +
    line(
      "M240 212h70M560 222h46M900 210h60M1180 214h84M1230 226h40M1560 212h60M1980 222h54",
      "#ffffff",
      5,
    ) +
    spread([420, 830, 1286, 1620, 2130], (x) => reeds(x, 236)),

  sunset: () =>
    sky("#f8c9a0") +
    sky("#f3ab88", 92) +
    shape(oval(1200, 148, 64), "#fbe3a4") +
    spread([140, 640, 1010, 1420, 1900, 2240], (x, i) =>
      cloud(x, 58 + (i % 2) * 26, 0.7 + (i % 3) * 0.12, "#fbe0c6"),
    ) +
    spread([420, 1086, 1318, 1690], (x, i) => gull(x, 40 + (i % 2) * 20)) +
    waves(152, 3, 24, "#b9606a", { inked: true }) +
    line(
      "M1150 170H1250M1168 186H1222M1138 200H1194M1214 200H1246",
      "#fbe3a4",
      6,
    ) +
    boat(760, 160, 0.7, "#fbe0c6") +
    boat(1710, 158, 0.55, "#fbe0c6") +
    waves(214, 8, 17, "#7d4660", { seed: 3, inked: true }),

  moonlight: () =>
    sky("#17344a") +
    spread(every(40, 2370, 34), (x, i) =>
      star(x, 14 + chance(i, 7) * 104, i % 4 === 0),
    ) +
    shape(
      "M1322 20C1294 22 1274 44 1276 70C1278 96 1300 116 1328 114C1340 113 1350 108 1358 100C1330 100 1310 84 1308 62C1306 44 1312 30 1322 20Z",
      "#f8dd9e",
    ) +
    spread([300, 900, 1660, 2120], (x, i) =>
      cloud(x, 84 - (i % 2) * 30, 0.8, "#2f5670"),
    ) +
    waves(152, 4, 24, "#2a5a76") +
    boat(1140, 166, 0.95, "#c5d8e1") +
    line("M1284 168H1350M1300 182H1336", "#f8dd9e", 5) +
    waves(186, 7, 18, "#1f4960", { seed: 2 }) +
    waves(212, 8, 14, "#123045", { seed: 5, inked: true }),

  harbour: () =>
    sky("#dcedf2") +
    flat(oval(1040, 60, 26), "#f8dd9e") +
    hills(150, 46, 6, "#b7cfd2", 2) +
    spread([480, 1130, 1580, 2180], (x, i) =>
      cloud(x, 48 + (i % 2) * 16, 0.7),
    ) +
    house(140, 172, [54, 58], "#ffffff") +
    house(194, 172, [66, 74], "#f8dd9e") +
    house(260, 172, [44, 50], "#b2dedd") +
    house(620, 172, [70, 60], "#f6d3c4") +
    house(690, 172, [48, 78], "#ffffff") +
    house(1080, 172, [52, 56], "#b2dedd") +
    house(1132, 172, [68, 78], "#ffffff") +
    house(1200, 172, [46, 60], "#f8dd9e") +
    house(1620, 172, [60, 70], "#ffffff") +
    house(1680, 172, [54, 54], "#f6d3c4") +
    house(2060, 172, [70, 76], "#f8dd9e") +
    house(2130, 172, [50, 58], "#ffffff") +
    lighthouse(1340, 178, 0.86) +
    shape(
      "M-10 172H1400C1412 172 1414 196 1402 196H-10ZM1560 172H2410V196H1560C1548 196 1550 172 1560 172Z",
      "#c9b48a",
    ) +
    waves(200, 5, 20, "#5fb3bf", { seed: 3 }) +
    boat(480, 204, 0.62) +
    boat(1480, 204, 0.8) +
    boat(1960, 204, 0.62) +
    waves(220, 5, 16, "#39748f", { seed: 6, inked: true }),

  storm: () =>
    sky("#8ea7b3") +
    sky("#7d97a5", 74) +
    spread([60, 330, 640, 900, 1180, 1420, 1700, 1960, 2260], (x, i) =>
      cloud(x, 34 + (i % 2) * 14, 1.5, i % 2 ? "#4b6777" : "#5d7888"),
    ) +
    spread([420, 1300, 1890], (x) =>
      shape(`M${x} 66l-20 40h16l-10 34l34 -46h-17l13 -28Z`, "#eebc56", 4),
    ) +
    spread(every(20, 2380, 46), (x, i) =>
      line(`M${x} ${78 + (i % 4) * 14}l-9 22`, "#dfebf1", 3.5),
    ) +
    waves(176, 14, 12, "#4d86a0", { seed: 4 }) +
    at(1246, 160, 0.85, `<g transform="rotate(-24)">${boat(0, 0, 1)}</g>`) +
    surf(204, "#2c7294"),

  seabed: () =>
    sky("#3f93a8") +
    sky("#2f7d95", 96) +
    flat("M1100 0H1190L1080 240H900ZM1300 0H1350L1370 240H1240Z", "#5aa7b8") +
    spread([300, 700, 1250, 1640, 2130], (x, i) =>
      fish(
        x,
        66 + (i % 2) * 44,
        0.8,
        ["#eebc56", "#dfebf1", "#e67a5e", "#79bbe3", "#eebc56"][i],
      ),
    ) +
    spread([180, 880, 1360, 1900], (x) => bubbles(x, 120)) +
    spread(every(16, 2384, 62), (x, i) =>
      weed(
        x,
        236,
        50 + chance(i, 5) * 74 - (i > 24 && i < 34 ? 24 : 0),
        i % 3 ? "#5da06a" : "#84bd72",
      ),
    ) +
    waves(222, 5, 14, "#e3cf9f", { seed: 3, inked: true }),

  depths: () =>
    sky("#16394a") +
    sky("#112e3f", 84) +
    sky("#0c2130", 168) +
    spread(every(30, 2370, 60), (x, i) =>
      line(
        `M${x} ${12 + chance(i, 9) * 190}h.01`,
        i % 5 ? "#5fb3bf" : "#eebc56",
        i % 5 ? 4 : 7,
      ),
    ) +
    jellyfish(390, 96, 1, "#b2dedd") +
    jellyfish(950, 120, 0.8, "#f0a18b") +
    jellyfish(1240, 84, 1.25, "#b2dedd") +
    jellyfish(1370, 130, 0.7, "#f0a18b") +
    jellyfish(1830, 100, 1, "#b2dedd") +
    jellyfish(2190, 124, 0.8, "#f0a18b") +
    shape(
      "M-10 250V214C80 196 150 226 260 214S460 190 600 212S860 232 1000 214S1240 196 1380 214S1640 230 1800 212S2100 196 2200 214S2340 222 2410 214V250Z",
      "#28495a",
    ),

  reservoir: () =>
    sky("#d5e9ee") +
    spread([200, 1060, 1500, 2150], (x, i) =>
      cloud(x, 46 + (i % 2) * 20, 0.8),
    ) +
    shape(
      "M-10 190L150 74L240 130L360 58L560 180L720 92L850 150L990 66L1190 186L1330 92L1430 140L1560 64L1760 180L1930 84L2040 138L2170 70L2410 190Z",
      "#a9c0c4",
    ) +
    flat(
      "M360 58L396 80L372 92L350 84L334 74ZM990 66L1024 86L1000 98L976 90L964 82ZM1560 64L1596 84L1570 96L1548 88L1534 80ZM2170 70L2204 88L2182 100L2158 92L2142 84Z",
      "#ffffff",
    ) +
    hills(186, 24, 9, "#8fb58a", 4) +
    spread(
      [
        40, 96, 300, 352, 660, 716, 772, 1050, 1104, 1390, 1446, 1640, 1950,
        2006, 2300,
      ],
      (x, i) => pine(x, 184, 0.62 + chance(i, 4) * 0.3),
    ) +
    // The bell tower that comes out of the reservoir of Sau.
    shape("M1216 214V110L1242 84L1268 110V214Z", "#e3cf9f") +
    flat("M1232 132a10 10 0 0 1 20 0V156H1232Z", deep) +
    line("M1216 172H1268M1230 188h10M1248 188h8", deep, 4) +
    waves(196, 3, 24, "#5fa9bd", { seed: 2, inked: true }) +
    line(
      "M1200 214H1284M1222 228H1262M520 214h70M860 222h50M1500 218h64M1820 212h48M2100 224h60",
      "#dfebf1",
      5,
    ),

  shoal: () =>
    sky("#36abae") +
    // One of them has changed its mind.
    [34, 92, 150, 208]
      .map((y, row) =>
        spread(every(40 + (row % 2) * 60, 2320 + (row % 2) * 60, 20), (x, i) =>
          row === 1 && i === 10
            ? at(
                x,
                y,
                -0.86,
                `<g transform="scale(1 -1)">${fish(0, 0, 1, "#e67a5e")}</g>`,
              )
            : fish(x, y, 0.86, (i + row) % 3 ? "#dfebf1" : "#b2dedd"),
        ),
      )
      .join(""),
};

/** Waves that break, for bad weather. */
function surf(y: number, colour: string) {
  const crest =
    "c46 -6 66 -46 104 -60c40 -14 76 8 66 30c-6 14 -28 10 -26 -5c-24 0 -30 22 -8 34c20 11 42 7 64 1";
  const d = `M0 ${y}${crest.repeat(12)}`;
  return flat(`${d}V240H0Z`, colour) + line(d);
}
