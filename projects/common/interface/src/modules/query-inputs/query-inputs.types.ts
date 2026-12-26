// 🏷️ Types

import type { ConditionOperator } from "./query-inputs.entities";

/** One filter node as a query gives it, written by hand. */
export interface FilterNodeValue {
  and?: FilterNodeValue[] | null | undefined;
  condition?:
    | null
    | undefined
    | {
        field: string;
        operator: ConditionOperator;
        values: string[];
      };
  not?: FilterNodeValue | null | undefined;
  or?: FilterNodeValue[] | null | undefined;
}

/** The most a filter tree may nest and hold. */
export interface FilterTreeLimits {
  depth: number;
  nodes: number;
  /** The operator whose two bounds are no nodes. */
  rangeOperator: string;
}

/** A query as the resolver receives it after validation. */
export interface QueryInputValue {
  filtering?: null | undefined | { root: FilterNodeValue };
  grouping?:
    | null
    | undefined
    | { filters?: null | string[] | undefined; levels: string[] };
  pagination: { page: number; size: number };
  path?: null | string[] | undefined;
  selecting?: null | undefined | { attributes: string[] };
  sorting?:
    | null
    | undefined
    | { levels: { field: string; order: "ascending" | "descending" }[] };
  viewing?: null | undefined | { view: string };
}

/** The most a query may ask of one API. */
export interface QueryLimits {
  groupingFilters: number;
  groupingLevels: number;
  pageSize: number;
  pathLength: number;
  selectingAttributes: number;
  sortingLevels: number;
}

/** A raw filter node, or its condition, before validation. */
export interface RawFilterNode {
  and?: unknown;
  condition?: unknown;
  not?: unknown;
  operator?: unknown;
  or?: unknown;
  root?: unknown;
  values?: unknown;
}
