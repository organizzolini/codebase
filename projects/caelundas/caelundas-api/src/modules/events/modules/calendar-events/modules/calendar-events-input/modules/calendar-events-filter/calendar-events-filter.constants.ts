import { ConditionOperator } from "@codebase/interface";

import { FILTER_OPERATORS } from "../../../../../../../filtering/filtering.constants";

import type { FilterOperator } from "../../../../../../../filtering/filtering.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The number a one-number comparison names, by its shared operator. */
export const SHARED_COMPARISONS: Readonly<Record<string, FilterOperator>> = {
  [ConditionOperator.AT_LEAST]: FILTER_OPERATORS.GTE,
  [ConditionOperator.AT_MOST]: FILTER_OPERATORS.LTE,
  [ConditionOperator.GREATER_THAN]: FILTER_OPERATORS.GT,
  [ConditionOperator.LESS_THAN]: FILTER_OPERATORS.LT,
};

/** A number as a condition's value writes one. */
export const NUMBER = /^-?\d+(?:\.\d+)?$/;
