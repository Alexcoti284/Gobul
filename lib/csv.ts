import type { Locale } from "@/config/site";

type Cell = string | number | null;

// Written the way a spreadsheet of that language expects it, so that it opens
// with a double click. The mark at the start is what makes it read the accents.
export function toCsv(rows: Cell[][], locale: Locale) {
  const [separator, point] = locale === "es" ? [";", ","] : [",", "."];

  const write = (cell: Cell) => {
    if (cell === null) return "";
    if (typeof cell === "number") return String(cell).replace(".", point);
    // What starts like a formula would run as one when the file is opened.
    const text = /^[=+\-@\t\r]/.test(cell) ? `'${cell}` : cell;
    return /[";,\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
  };

  return `\uFEFF${rows.map((row) => row.map(write).join(separator)).join("\r\n")}\r\n`;
}
