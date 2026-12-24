// The bar at the bottom of a phone has no room for all of them: the ones with
// "onProfile" are reached from your own profile there. The key is also the name
// of the icon.
export const navLinks = [
  { key: "home", href: "/feed", onProfile: false },
  { key: "bestiary", href: "/bestiary", onProfile: false },
  { key: "trips", href: "/trips", onProfile: true },
  { key: "spots", href: "/spots", onProfile: false },
  { key: "chest", href: "/rewards", onProfile: true },
  { key: "gear", href: "/gear", onProfile: true },
  { key: "stats", href: "/stats", onProfile: true },
  { key: "ranking", href: "/ranking", onProfile: true },
  { key: "people", href: "/people", onProfile: true },
  { key: "settings", href: "/settings", onProfile: true },
] as const;
