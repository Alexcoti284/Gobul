// What the fish lies on in the photos of the tests.
export type Ground = "deck" | "sand" | "grass";
type Random = () => number;

const width = 1200;
const height = 900;

const times = (count: number, draw: (i: number) => string) =>
  Array.from({ length: count }, (_, i) => draw(i)).join("");
const rect = (y: number, h: number, fill: string) =>
  `<rect y="${y}" width="${width}" height="${h}" fill="${fill}"/>`;

export const grounds: Record<Ground, (random: Random) => string> = {
  deck: (random) =>
    times(6, (i) => {
      const y = i * 150;
      const x = 80 + random() * 200;
      return (
        rect(y, 150, ["#d8b98f", "#d2b187", "#dcbf97"][i % 3]) +
        rect(y + 143, 7, "#a98660") +
        `<path d="M0 ${y + 40 + random() * 60}q300 ${random() * 30 - 15} 600 0t600 0" fill="none" stroke="#c4a074" stroke-width="4"/>` +
        times(
          2,
          (n) =>
            `<circle cx="${x + n * 760}" cy="${y + 72}" r="8" fill="#96744f"/>`,
        )
      );
    }),
  sand: (random) =>
    rect(0, height, "#f1e0ba") +
    times(
      9,
      (i) =>
        `<path d="M-20 ${60 + i * 105}q200 ${-40 + random() * 20} 410 0t410 0t420 0" fill="none" stroke="#e6d0a0" stroke-width="10" stroke-linecap="round"/>`,
    ) +
    times(
      90,
      () =>
        `<circle cx="${random() * width}" cy="${random() * height}" r="${2 + random() * 4}" fill="#cfb47f"/>`,
    ),
  grass: (random) =>
    rect(0, height, "#b9c08c") +
    times(170, () => {
      const [x, y] = [random() * width, random() * height];
      const lean = random() * 40 - 20;
      return `<path d="M${x} ${y}q${lean / 2} -30 ${lean} -60" fill="none" stroke="${random() > 0.5 ? "#a3ad74" : "#cbd0a2"}" stroke-width="7" stroke-linecap="round"/>`;
    }),
};
