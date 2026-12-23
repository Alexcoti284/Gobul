import type { SVGProps } from "react";

import { cn } from "@/lib/utils";

// One letter per colour; a dot is empty. By day the outline is the same as in
// the species and the mascot, so everything looks drawn by the same hand.
const colours: Record<string, string> = {
  w: "#ffffff",
  s: "#b7d8f1",
  b: "#2a6fb0",
  t: "#2fc6bc",
  e: "#1a9f98",
  c: "#ff8872",
  r: "#de5f4a",
  y: "#ffcb57",
  g: "#dba32c",
  o: "#b98350",
  p: "#f6c9a2",
  // These follow the theme.
  k: "var(--color-outline)",
  q: "var(--color-sand-2)",
  h: "var(--color-field)",
};

const icons = {
  home: `
................
.......kk.......
......kcck.kk...
.....kcccckrk...
....kcccccckk...
...kccccccccck..
..kcccccccccrrk.
.kccccccccccrrrk
.kkkwwwwwwwwkkk.
...kwsswwoowk...
...kwsswwoowk...
...kwwwwwoowk...
...kwwwwwoowk...
...kkkkkkkkkk...`,
  bestiary: `
...kkkkkkkkkkk..
..kttttttttttk..
.kettttttttttk..
.kettttttttttk..
.kettwwwttwttk..
.ketwkwwwwwttk..
.kettwwwttwttk..
.kettttttttttk..
.kettttttttttk..
.kettttttttttk..
.keeeeeeeeeeek..
.kkkkkkkkkkkkk..
.kkwwwwwwwwwwk..
.kkwsssssssswk..
..kkkkkkkkkkkk..`,
  trips: `
.......kk.......
......kwkk......
......kwkck.....
.....kwwkck.....
.....kwwkcck....
....kwwwkcck....
....kwwwkccck...
...kwwwwkcccrk..
...kwwwwkcccrk..
..kwwwwwkccccrk.
..kkkkkkkkkkkkk.
.......kok......
kkkkkkkkkkkkkkkk
.koooooooooooyk.
..kooooooooook..
...kkkkkkkkkk...`,
  spots: `
.....kkkkkk.....
...kkcccccckk...
..kcccccccccrk..
..kccckkkkccrk..
.kccckwwwwkccrk.
.kccckwwwwkccrk.
.kccckwwwwkccrk.
.kcccckkkkcccrk.
..kcccccccccrk..
...kcccccccrk...
...kcccccccrk...
....kcccccrk....
.....kcccrk.....
......kcrk......
.......kk.......`,
  gear: `
................
.....kkkkkk.....
....kk....kk....
....k......k....
.kkkkkkkkkkkkkk.
kttttttttttttttk
kteeeeeeeeeeeetk
kttttttyyttttttk
kkkkkkkyykkkkkkk
kttttttyyttttttk
kttttttttttttttk
kttttttttttttttk
keeeeeeeeeeeeeek
.kkkkkkkkkkkkkk.`,
  stats: `
............kkk.
............kbk.
............kbk.
.......kkk..kbk.
.......kyk..kbk.
.......kyk..kbk.
.......kyk..kbk.
.......kyk..kbk.
..kkk..kyk..kbk.
..ktk..kyk..kbk.
..ktk..kyk..kbk.
..ktk..kyk..kbk.
..ktk..kyk..kbk.
kkkkkkkkkkkkkkkk`,
  ranking: `
..kkkkkkkkkkkk..
..kyyyyyyyyyyk..
kkkywyyyyyyggkkk
k.kywyyyyyyggk.k
k.kywyyyyyyggk.k
kkkywyyyyyyggkkk
.kkkywyyyyggkkk.
...kkyyyyggkk...
....kkyyggkk....
......kyyk......
......kggk......
.....kkkkkk.....
....kooooook....
....kooooook....
....kkkkkkkk....`,
  people: `
.....kkkkkk.....
....kyyyyyyk....
...kyyyyyyygk...
...krrrrrrrrk...
.kkkkkkkkkkkkkk.
.kyyyyyyyyyyygk.
..kkkkkkkkkkkk..
...kpkppppkpk...
...kppppppppk...
...kppkkkkppk...
....kppppppk....
...kkkkkkkkkk...
..kttttttttttk..
.kttttttttttttk.
.kkkkkkkkkkkkkk.`,
  settings: `
.....kkkk.....
.kkk.kssk.kkk.
.ksskksskkssk.
.kssssssssssk.
..kssssssssk..
kkksskkkksskkk
kssssk..kssssk
kssssk..kssssk
kkksskkkksskkk
..kssssssssk..
.kssssssssssk.
.ksskksskkssk.
.kkk.kssk.kkk.
.....kkkk.....`,
  calendar: `
...kk......kk...
.kkcckkkkkkcckk.
.kccccccccccccrk
.kccccccccccccrk
.kkkkkkkkkkkkkkk
.kwwwwwwwwwwwwwk
.kwsswwsswwsswwk
.kwsswwsswwsswwk
.kwwwwwwwwwwwwwk
.kwsswwccwwsswwk
.kwsswwccwwsswwk
.kwwwwwwwwwwwwwk
.kkkkkkkkkkkkkkk`,
  rod: `
.............kk.
............koks
...........kok.s
..........kok..s
.........kok...s
........kok....s
.......kok.....s
......kok......s
.....kok.......s
....kkok......cc
...kbkk.......cc
..kbbkk.......ww
.kbbkssk........
kbbkksk.........
kbk.kk..........
kk..............`,
  reel: `
..kkkkkkkkkk....
..kssssssssk....
..kkkkkkkkkk....
...kttttttk.....
...kteeeetk.kkk.
...kttttttkkkok.
...kteeeetkssok.
...kttttttkkkok.
...kteeeetk.kkk.
..kkkkkkkkkk....
..kssssssssk....
..kkkkkkkkkk....
.....kssk.......
....kkkkkk......`,
  line: `
.....kkkkkk.....
...kkbbbbbbkk...
..kbbsbbbbbbbk..
..kbsbbkkbbbbk..
.kbbbbkwwkbbbbk.
.kbbbkwwwwkbbbk.
.kbbbkwwwwkbbbk.
.kbbbbkwwkbbbbk.
..kbbbbkkbbbbk..
..kbbbbbbbbsbk..
...kkbbbbbbkk...
.....kkkkkk.hh..
...........h....
.........hh.....
.......hh.......`,
  lure: `
....kkkkkk......
..kktttttttkk...
.kttktttttttekk.
kwwkkkttcttttek.
kwwwkwwwcwwwwwkk
.kwwwwwwwwwwwk..
..kkkkwkkkwkk...
.....khk.khk....
.....khk.khk....
...khhk.khhk....
...kkk..kkk.....`,
  leader: `
.....kkk....
....khhhk...
....khkhk...
....khhhk...
.....khk....
.....khk....
.....khk....
.....khk....
.....khk..k.
.....khk.khk
.....khkkhhk
.....khk.khk
.....khhkhhk
......khhhk.
.......kkk..`,
  heart: `
..kkk...kkk..
.kccrk.krrrk.
kcccrrkrrrrrk
kccrrrrrrrrrk
kcrrrrrrrrrrk
.krrrrrrrrrk.
..krrrrrrrk..
...krrrrrk...
....krrrk....
.....krk.....
......k......`,
  heartEmpty: `
..hhh...hhh..
.h...h.h...h.
h.....h.....h
h...........h
h...........h
.h.........h.
..h.......h..
...h.....h...
....h...h....
.....h.h.....
......h......`,
  float: `
.......kk.......
.......kk.......
.......kk.......
.....kkkkkk.....
...kkcccccckk...
..kccwcccccrrk..
.kccwcccccccrrk.
.kcccccccccccrk.
.kkkkkkkkkkkkkk.
.kwwwwwwwwwwwsk.
.kwwwwwwwwwwssk.
..kwwwwwwwwssk..
...kkwwwwsskk...
.....kkkkkk.....
.......kk.......`,
  sun: `
......g......
..g.......g..
....ggggg....
...gyyyyyg...
..gyyyyyyyg..
..gyyyyyyyg..
g.gyyyyyyyg.g
..gyyyyyyyg..
..gyyyyyyyg..
...gyyyyyg...
....ggggg....
..g.......g..
......g......`,
  moon: `
.....bbbb....
...bbssb.....
..bsssb......
.bssssb......
.bsssb.......
bssssb.......
bssssb.......
bsssssb......
.bsssssb...bb
.bssssssbbbsb
..bssssssssb.
...bbssssbb..
.....bbbb....`,
  auto: `
....gggbbb....
..ggyyybbbbb..
.gyyyyybbbbbb.
.gyyyyybbbsbb.
gyyyyyybbbbbbb
gyyyyyybbbbbbb
gyyyyyybsbbbbb
gyyyyyybbbbbbb
gyyyyyybbbbsbb
gyyyyyybbbbbbb
.gyyyyybbbbbb.
.gyyyyybbsbbb.
..ggyyybbbbb..
....gggbbb....`,
  cloud: `
.........qqqqq..........
.......qqqqqqqq.........
..qqq.qqqqqqqqqqqqq.....
.qqqqqqqqqqqqqqqqqqqq...
qqqqqqqqqqqqqqqqqqqqqqqq
.qqqqqqqqqqqqqqqqqqqqqq.`,
  bubble: `
..ttt..
.t...t.
t.w...t
t.....t
t.....t
.t...t.
..ttt..`,
};

export type PixelIconName = keyof typeof icons;

// A run of equal pixels is one rectangle; each colour is one path.
function draw(grid: string) {
  const rows = grid.trim().split("\n");
  const paths: Record<string, string> = {};
  rows.forEach((row, y) => {
    for (const run of row.matchAll(/([a-z])\1*/g)) {
      const { length } = run[0];
      paths[run[1]] =
        `${paths[run[1]] ?? ""}M${run.index} ${y}h${length}v1h-${length}z`;
    }
  });
  return {
    width: Math.max(...rows.map((row) => row.length)),
    height: rows.length,
    paths: Object.entries(paths),
  };
}

const drawn = Object.fromEntries(
  Object.entries(icons).map(([name, grid]) => [name, draw(grid)]),
) as Record<PixelIconName, ReturnType<typeof draw>>;

type PixelIconProps = SVGProps<SVGSVGElement> & {
  name: PixelIconName;
  scale?: number; // screen pixels for each drawn one
};

// Always decorative: there is text next to it, or a label around it.
export function PixelIcon({
  name,
  scale = 2,
  className,
  ...props
}: PixelIconProps) {
  const { width, height, paths } = drawn[name];
  return (
    <svg
      aria-hidden
      width={width * scale}
      height={height * scale}
      viewBox={`0 0 ${width} ${height}`}
      shapeRendering="crispEdges"
      className={cn("shrink-0", className)}
      {...props}
    >
      {paths.map(([key, d]) => (
        <path key={key} fill={colours[key]} d={d} />
      ))}
    </svg>
  );
}
