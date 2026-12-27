import {
  BestiaryIcon,
  ChestIcon,
  GearIcon,
  HomeIcon,
  PeopleIcon,
  RankingIcon,
  SettingsIcon,
  SpotsIcon,
  StatsIcon,
  TripsIcon,
} from "@/components/icons";

// By groups: fishing, what you have, everyone else and the settings. The bar of
// a phone only has room for some; the rest are in its "More".
export const navGroups = [
  [
    { key: "home", href: "/feed", icon: HomeIcon, onBar: true },
    { key: "trips", href: "/trips", icon: TripsIcon, onBar: true },
    { key: "bestiary", href: "/bestiary", icon: BestiaryIcon, onBar: true },
    { key: "spots", href: "/spots", icon: SpotsIcon, onBar: false },
  ],
  [
    { key: "chest", href: "/rewards", icon: ChestIcon, onBar: false },
    { key: "gear", href: "/gear", icon: GearIcon, onBar: false },
    { key: "stats", href: "/stats", icon: StatsIcon, onBar: false },
  ],
  [
    { key: "ranking", href: "/ranking", icon: RankingIcon, onBar: false },
    { key: "people", href: "/people", icon: PeopleIcon, onBar: false },
  ],
  [{ key: "settings", href: "/settings", icon: SettingsIcon, onBar: false }],
] as const;

export const navLinks = navGroups.flat();
