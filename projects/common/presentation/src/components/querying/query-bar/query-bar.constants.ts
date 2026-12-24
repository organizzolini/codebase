import {
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Equal,
  EqualNot,
} from "lucide-react";

import type {
  QueryBarIcons,
  QueryCatalogOption,
  QueryNumberOperator,
  QuerySliceKey,
} from "./query-bar.types";
import type { LucideIcon } from "lucide-react";

// 🔐 Private Constants

// 🔑 Public Constants

/** Starts a caller's row's value in a menu, apart from the catalog's. */
export const CALLER_PREFIX = "caller:";

/** Starts the value of a category's branch, which is never picked. */
export const CATEGORY_PREFIX = "category:";

/** The view strip's option while no preset view is picked. */
export const CUSTOM_VIEW: QueryCatalogOption = {
  name: "Custom",
  note: "Only what you choose, with no preset beneath.",
  slug: "custom",
};

/** The rows a page holds when the query names none. */
export const DEFAULT_PAGE_SIZE = 50;

/** Every strip without its icon. */
export const NO_ICONS: QueryBarIcons = {
  display: null,
  filter: null,
  group: null,
  layout: null,
  page: null,
  select: null,
  sort: null,
  view: null,
};

/** The comparisons, as their menu orders them. */
export const NUMBER_OPERATOR_ORDER: readonly QueryNumberOperator[] = [
  "eq",
  "neq",
  "gt",
  "gte",
  "lt",
  "lte",
  "between",
  "not_between",
];

/** Each comparison's words, icon and how many values it takes. */
export const NUMBER_OPERATORS: Readonly<
  Record<QueryNumberOperator, { count: 1 | 2; icon: LucideIcon; name: string }>
> = {
  between: { count: 2, icon: ArrowLeftRight, name: "is between" },
  eq: { count: 1, icon: Equal, name: "equals" },
  gt: { count: 1, icon: ChevronRight, name: "is greater than" },
  gte: { count: 1, icon: ChevronsRight, name: "is at least" },
  lt: { count: 1, icon: ChevronLeft, name: "is less than" },
  lte: { count: 1, icon: ChevronsLeft, name: "is at most" },
  neq: { count: 1, icon: EqualNot, name: "does not equal" },
  not_between: { count: 2, icon: ArrowLeftRight, name: "is not between" },
};

/** The slices whose change leaves the same results, so the page stays. */
export const PAGE_KEEPING_SLICES: ReadonlySet<QuerySliceKey> = new Set([
  "pagination",
  "selecting",
]);

/** The rows per page the page strip offers. */
export const PAGE_SIZES = [25, 50, 100] as const;
