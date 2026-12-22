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
  filter?: null | string | undefined;
  not?: FilterNodeValue | null | undefined;
  or?: FilterNodeValue[] | null | undefined;
  range?:
    | null
    | undefined
    | {
        end?: null | number | undefined;
        field: string;
        start?: null | number | undefined;
      };
}

/** The most a filter tree may nest and hold. */
export interface FilterTreeLimits {
  depth: number;
  nodes: number;
}

/** A query as the resolver receives it after validation. */
export type QueryInputValue = z.infer<typeof queryInputSchema>;

/** A raw filter node as a request sends it, before validation. */
export interface RawFilterNode {
  and?: unknown;
  not?: unknown;
  or?: unknown;
  root?: unknown;
}
