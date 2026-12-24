// 🏷️ Types

import type { queryInputSchema } from "./query-inputs.constants";
import type { ConditionOperator } from "./query-inputs.entities";
import type { z } from "zod";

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
export type QueryInputValue = z.infer<typeof queryInputSchema>;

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
