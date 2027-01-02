import { isRelativePeriod } from "../../../query-bar/components/date-facet/components/date-picker/date-picker.utilities";
import { toQueryInput } from "../../../query-bar/query-bar.utilities";

import { DATE_FIELD, statedFilteringSchema } from "./query-language.constants";

import type { QueryFilterRule, QueryInputShape } from "./query-language.types";

// 🌎 Public Functions

/** The filter a query string holds, less a current period's days; nothing when it has none besides days, or cannot be read. */
export function readLinkFiltering(link: string): QueryInputShape["filtering"] {
  const days: QueryFilterRule[] = [];
  const others: QueryFilterRule[] = [];

  for (const rule of parseRules(new URLSearchParams(link).get("filtering"))) {
    const [first = ""] = rule.values;

    if (rule.field !== DATE_FIELD) others.push(rule);
    else if (!isRelativePeriod(first)) days.push(rule);
  }

  // The days go first, so links that state them elsewhere read the same.
  const { filtering } = toQueryInput({
    display: [],
    filtering: { rules: [...days, ...others] },
    layout: "",
  });
  const root = filtering?.root;
  const isFiltered =
    root !== undefined &&
    "and" in root &&
    root.and.some(
      (node) => !("condition" in node) || node.condition.field !== DATE_FIELD,
    );

  return isFiltered ? { root } : undefined;
}

// 🔏 Private Functions

/** The rules of a link's `filtering`; none when it is no filter. */
function parseRules(stated: null | string): readonly QueryFilterRule[] {
  try {
    return statedFilteringSchema.parse(JSON.parse(stated ?? "")).rules;
  } catch {
    return [];
  }
}
