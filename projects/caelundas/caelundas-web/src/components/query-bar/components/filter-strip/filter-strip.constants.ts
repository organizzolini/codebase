import {
  ArrowLeftRight,
  Ban,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Equal,
  EqualNot,
  TextSearch,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

// 🔐 Private Constants

// 🔑 Public Constants

export const TITLE = "Filter";

/**
 * Each operator's symbol in its menu.
 */
export const OPERATOR_ICONS: Readonly<Record<string, LucideIcon>> = {
  between: ArrowLeftRight,
  contains: TextSearch,
  eq: Equal,
  gt: ChevronRight,
  gte: ChevronsRight,
  is_any_of: Check,
  is_none_of: Ban,
  lt: ChevronLeft,
  lte: ChevronsLeft,
  neq: EqualNot,
  not_between: ArrowLeftRight,
  not_contains: TextSearch,
};
