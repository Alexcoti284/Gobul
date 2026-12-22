import {
  Backpack,
  BookOpen,
  ChartColumn,
  House,
  MapPin,
  Sailboat,
  Search,
  Settings,
  Trophy,
} from "lucide-react";

export const navLinks = [
  { key: "home", href: "/feed", icon: House },
  { key: "bestiary", href: "/bestiary", icon: BookOpen },
  { key: "trips", href: "/trips", icon: Sailboat },
  { key: "spots", href: "/spots", icon: MapPin },
  { key: "gear", href: "/gear", icon: Backpack },
  { key: "stats", href: "/stats", icon: ChartColumn },
  { key: "ranking", href: "/ranking", icon: Trophy },
  { key: "people", href: "/people", icon: Search },
  { key: "settings", href: "/settings", icon: Settings },
] as const;
