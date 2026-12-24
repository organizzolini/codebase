import { numberOperatorSchema } from "../../query-string.constants";

import type { FilterRule } from "../../../calendar-frame/events-api.types";
import type { QueryFilterRule } from "@codebase/presentation";

// 🌎 Public Functions

/** The shared strip's rules as the link spells them. */
export function toLinkRules(rules: readonly QueryFilterRule[]): FilterRule[] {
  const written: FilterRule[] = [];

  for (const { field, negated, operator, values } of rules) {
    let spelled: FilterRule["operator"];

    if (operator === "IS") {
      spelled = negated === true ? "IS_NONE_OF" : "IS_ANY_OF";
    } else if (operator === "CONTAINS") {
      spelled = negated === true ? "NOT_CONTAINS" : "CONTAINS";
    } else {
      spelled = numberOperatorSchema.parse(operator);
    }

    written.push({ field, operator: spelled, values: [...values] });
  }

  return written;
}

/** The link's rules as the shared strip holds them: `negated` for "none of". */
export function toQueryRules(rules: readonly FilterRule[]): QueryFilterRule[] {
  const drawn: QueryFilterRule[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const { field, operator, values } of rules) {
    if (operator === "IS_ANY_OF" || operator === "IS_NONE_OF") {
      drawn.push({
        field,
        ...(operator === "IS_NONE_OF" ? { negated: true } : {}),
        operator: "IS",
        values,
      });
    } else if (operator === "CONTAINS" || operator === "NOT_CONTAINS") {
      drawn.push({
        field,
        ...(operator === "NOT_CONTAINS" ? { negated: true } : {}),
        operator: "CONTAINS",
        values,
      });
    } else {
      drawn.push({
        field,
        operator: numberOperatorSchema.parse(operator),
        values,
      });
    }
  }

  return drawn;
}

// 🔏 Private Functions
