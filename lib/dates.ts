// "2026-12-22T09:30", the format of <input type="datetime-local">. The time zone
// is a parameter so the server and the browser write the same thing.
export const toLocalInput = (date: Date, timeZone?: string) =>
  new Intl.DateTimeFormat("sv-SE", {
    timeZone,
    dateStyle: "short",
    timeStyle: "short",
  })
    .format(date)
    .replace(" ", "T");

// Only for the browser, which knows the time zone of its user.
export function fromLocalInput(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString();
}
