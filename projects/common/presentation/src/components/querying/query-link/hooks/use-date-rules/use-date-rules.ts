import { isRelativePeriod } from "../../../query-bar/components/date-facet/components/date-picker/date-picker.utilities";
import { DATE_FIELD } from "../../components/query-language/query-language.constants";
import { readRules } from "../../query-rules.utilities";

import type {
  QueryFilterRule,
  QueryState,
} from "../../components/query-language/query-language.types";
import type { LinkDays, UseDateRulesResult } from "./use-date-rules.types";

// 🧩 Hook

/**
 * Writes the link's days as its date rule.
 */
export function useDateRules(): UseDateRulesResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    readLinkDays,
    toDatedRules,
    toDatesSearch,
  };
}

// 🔏 Private Functions

/** The link's date rule as written, a word unresolved, or nothing. */
function readLinkDays(
  filter: readonly QueryFilterRule[] | undefined,
): LinkDays | undefined {
  for (const { field, values } of filter ?? []) {
    const [first, last] = values;

    if (field !== DATE_FIELD || first === undefined) continue;

    if (isRelativePeriod(first)) return [first];

    if (last !== undefined) return [first, last];
  }

  return undefined;
}

/** The rules with the days' one in place of any there was, last; none for no days. */
function toDatedRules(
  filter: readonly QueryFilterRule[] | undefined,
  dates: LinkDays | undefined,
): QueryFilterRule[] {
  const rules = readRules(filter);

  if (dates !== undefined) {
    rules.push({ field: DATE_FIELD, operator: "BETWEEN", values: [...dates] });
  }

  return rules;
}

/** The link showing these days. */
function toDatesSearch<TSearch extends Pick<QueryState, "filtering">>(
  previous: Readonly<TSearch>,
  dates: LinkDays,
): TSearch {
  return {
    ...previous,
    filtering: { rules: toDatedRules(previous.filtering?.rules, dates) },
  };
}
