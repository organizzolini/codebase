import { BookA, History, Library, Search } from "lucide-react";

import type { NavigationItem } from "./application-sidebar.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * The pages the sidebar links to.
 */
export const navigationItems: NavigationItem[] = [
  { href: "/search", icon: Search, label: "Search" },
  { href: "/dictionary", icon: BookA, label: "Dictionary" },
  { href: "/library", icon: Library, label: "Library" },
  { href: "/history", icon: History, label: "History" },
];
