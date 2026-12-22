// "32,5" and "32.5" both count: Spanish keyboards write a comma. Anything that
// is not a plain number gives NaN.
export function parseDecimal(text: string) {
  const clean = text.trim();
  return /^\d{1,4}([.,]\d{1,3})?$/.test(clean)
    ? Number(clean.replace(",", "."))
    : NaN;
}
