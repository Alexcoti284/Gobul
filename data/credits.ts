// The 3D models of other people, in models/. Everything else that is drawn in
// the app was made for it. Checked on their pages in December 2026.
const cc0 = {
  name: "CC0 1.0",
  url: "https://creativecommons.org/publicdomain/zero/1.0/",
};
const ccBy = {
  name: "CC BY 3.0",
  url: "https://creativecommons.org/licenses/by/3.0/",
};

export const modelCredits = [
  {
    file: "kingfish",
    title: "Kingfish",
    author: "Poly by Google",
    url: "https://poly.pizza/m/e_Lkl7E-Tc8",
    license: ccBy,
  },
  {
    file: "trout",
    title: "Trout",
    author: "Poly by Google",
    url: "https://poly.pizza/m/0HCLwTdxvz5",
    license: ccBy,
  },
  {
    file: "fishing-rod",
    title: "Fishing Rod",
    author: "Quaternius",
    url: "https://poly.pizza/m/lDlWQjn9Zg",
    license: cc0,
  },
  {
    file: "lure",
    title: "Lure",
    author: "Quaternius",
    url: "https://poly.pizza/m/JknXyvHxtD",
    license: cc0,
  },
  {
    file: "worm",
    title: "Worm",
    author: "Quaternius",
    url: "https://poly.pizza/m/KiNAaBa4cK",
    license: cc0,
  },
] as const;
