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

import { ChestIcon } from "@/components/chest";

// The bar at the bottom of a phone has no room for all of them: the ones with
// "onProfile" are reached from your own profile there.
export const navLinks = [
  { key: "home", href: "/feed", icon: House, onProfile: false },
  { key: "bestiary", href: "/bestiary", icon: BookOpen, onProfile: false },
  { key: "trips", href: "/trips", icon: Sailboat, onProfile: true },
  { key: "spots", href: "/spots", icon: MapPin, onProfile: false },
  { key: "chest", href: "/rewards", icon: ChestIcon, onProfile: true },
  { key: "gear", href: "/gear", icon: Backpack, onProfile: true },
  { key: "stats", href: "/stats", icon: ChartColumn, onProfile: true },
  { key: "ranking", href: "/ranking", icon: Trophy, onProfile: true },
  { key: "people", href: "/people", icon: Search, onProfile: true },
  { key: "settings", href: "/settings", icon: Settings, onProfile: true },
] as const;
