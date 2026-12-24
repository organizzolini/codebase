import { BookA, History, Library } from "lucide-react";

import type { NavigationItem } from "./application-sidebar.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * The pages the sidebar links to.
 */
export const navigationItems: NavigationItem[] = [
  { href: "/dictionary", icon: BookA, label: "Dictionary" },
  { href: "/library", icon: Library, label: "Library" },
  { href: "/history", icon: History, label: "History" },
];
