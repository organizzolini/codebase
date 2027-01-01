import { isRelativePeriod } from "../../../query-bar/components/date-facet/components/date-picker/date-picker.utilities";
import { toQueryInput } from "../../../query-bar/query-bar.utilities";

import { DATE_FIELD, statedFilteringSchema } from "./query-language.constants";

import type { QueryFilterRule, QueryInputShape } from "./query-language.types";

// 🌎 Public Functions

/** The filter a query string holds, less a current period's days; nothing when it has none besides days, or cannot be read. */
export function readLinkFiltering(link: string): QueryInputShape["filtering"] {
  const rules = parseRules(new URLSearchParams(link).get("filtering"));
  const { filtering } = toQueryInput({
    display: [],
    filtering: {
      rules: rules.filter(
        ({ field, values: [first = ""] }) =>
          field !== DATE_FIELD || !isRelativePeriod(first),
      ),
    },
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
