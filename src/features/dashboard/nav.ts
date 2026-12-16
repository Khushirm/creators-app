import {
  BookOpenIcon,
  CalendarIcon,
  ChartBarIcon,
  ChatCircleDotsIcon,
  HandshakeIcon,
  HouseIcon,
  ImagesIcon,
  LightningIcon,
  WalletIcon,
} from "@phosphor-icons/react/dist/ssr";
import type { Icon } from "@phosphor-icons/react";

export interface NavItem {
  href: string;
  label: string;
  icon: Icon;
  badge?: number;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

/** Sidebar structure from the design ("Sidebar" — OVERVIEW / MAIN / MORE). */
export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Overview",
    items: [
      { href: "/home", label: "Home", icon: HouseIcon },
      { href: "/bookings", label: "Bookings", icon: CalendarIcon },
      { href: "/messages", label: "Messages", icon: ChatCircleDotsIcon },
      { href: "/analytics", label: "Analytics", icon: ChartBarIcon },
    ],
  },
  {
    label: "Main",
    items: [
      { href: "/brands", label: "Brands & Work", icon: HandshakeIcon, badge: 3 },
      { href: "/dm-automation", label: "DM Automation", icon: LightningIcon },
      { href: "/scheduling", label: "Scheduling Posts", icon: ImagesIcon },
    ],
  },
  {
    label: "More",
    items: [
      { href: "/wallet", label: "Wallet & Earnings", icon: WalletIcon },
      { href: "/learn", label: "Learn & Earn", icon: BookOpenIcon },
    ],
  },
];

/** Sections that exist in the navigation but are outside this prototype's scope. */
export const PLACEHOLDER_SECTIONS = NAV_GROUPS.flatMap((g) => g.items).filter(
  (i) => i.href !== "/home" && i.href !== "/bookings",
);
