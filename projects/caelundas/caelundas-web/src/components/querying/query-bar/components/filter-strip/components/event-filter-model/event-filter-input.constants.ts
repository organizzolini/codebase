import { DERIVED_OPERATORS } from "./event-filters.constants";

import type { FilterOperator } from "../../../../../../../graphql/generated/operations";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * The API's operator for each operator name the filter tree and the link hold.
 */
export const FILTER_OPERATORS: Readonly<Record<string, FilterOperator>> = {
  between: "BETWEEN",
  contains: "CONTAINS",
  eq: "EQ",
  gt: "GT",
  gte: "GTE",
  has_all_of: "HAS_ALL_OF",
  has_any_of: "HAS_ANY_OF",
  is_any_of: "IS_ANY_OF",
  is_none_of: "IS_NONE_OF",
  lt: "LT",
  lte: "LTE",
  neq: "NEQ",
  not_between: "NOT_BETWEEN",
  not_contains: "NOT_CONTAINS",
};

/**
 * Range operators; a rule holding fewer ends is unfinished.
 */
export const RANGE_OPERATORS: ReadonlySet<string> = new Set([
  DERIVED_OPERATORS.between,
  DERIVED_OPERATORS.notBetween,
]);
