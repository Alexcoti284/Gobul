// "Lúcio" and "lucio" are the same thing for someone typing with wet hands.
const simplify = (text: string) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

export const matchesSearch = (query: string, ...texts: string[]) =>
  texts.some((text) => simplify(text).includes(simplify(query)));
