// Weeks go from Monday to Sunday and travel as their Monday, "2026-12-21".
const DAY = 86_400_000;
const WEEK = 7 * DAY;

const isoDate = (time: number) => new Date(time).toISOString().slice(0, 10);

export function mondayOf(date: Date, timeZone: string) {
  const local = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
  const daysSinceMonday = (new Date(local).getUTCDay() + 6) % 7;
  return isoDate(Date.parse(local) - daysSinceMonday * DAY);
}

// How many weeks someone has kept going fishing. One week off is forgiven, but
// two in a row put the light out. Weeks off do not count, only those fished.
export function streakOf(fished: string[], thisWeek: string) {
  const now = Date.parse(thisWeek);
  let weeks = 0;
  let best = 0;
  let last = -Infinity;
  for (const week of fished.toSorted().map((week) => Date.parse(week))) {
    weeks = week - last <= 2 * WEEK ? weeks + 1 : 1;
    best = Math.max(best, weeks);
    last = week;
  }

  const weeksAgo = (now - last) / WEEK;
  return {
    weeks: weeksAgo <= 2 ? weeks : 0,
    best,
    fishedThisWeek: weeksAgo <= 0,
    lastChance: weeksAgo === 2, // last week was the one off
    recent: Array.from({ length: 8 }, (_, i) => {
      const week = isoDate(now - (7 - i) * WEEK);
      return { week, fished: fished.includes(week) };
    }),
  };
}
export type Streak = ReturnType<typeof streakOf>;
