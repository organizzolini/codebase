// 🏷️ Types

import type { MeanderFilterOperator as MeanderFilterOperatorMap } from "./meander-filter-plan.constants";

/** Rules and nested groups joined under one combinator, validated. */
export interface MeanderFilterGroup {
  combinator: "and" | "or";
  groups: MeanderFilterGroup[];
  rules: MeanderFilterRule[];
}

/** One operator of {@link MeanderFilterOperatorMap}. */
export type MeanderFilterOperator =
  (typeof MeanderFilterOperatorMap)[keyof typeof MeanderFilterOperatorMap];

/** One validated condition of a filter. */
export interface MeanderFilterRule {
  field: string;
  flag: boolean | null;
  numbers: number[];
  operator: MeanderFilterOperator;
  text: null | string;
}
