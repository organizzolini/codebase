import { isRelativePeriod } from "@codebase/presentation";

import { DEFAULT_PAGE_SIZE } from "../../../../../../../layouts/components/layout-sections/calendar-reads.constants";
import { DATE_FIELD } from "../../../../../../query-string.constants";
import { readRules } from "../../date-rules.utilities";

import type { CalendarSearch } from "../../../use-layout-query/calendar-search.types";
import type { LinkDays } from "../../use-layout.types";
import type { UseDateRulesResult } from "./use-date-rules.types";
import type { QueryFilterRule } from "@codebase/presentation";

// 🧩 Hook

/**
 * Writes the link's days as its date rule, and the page new days return to.
 */
export function useDateRules(): UseDateRulesResult {
  // 🪝 Hooks

  // 🏗 Setup
  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    readLinkDays,
    toDateRule,
    toDatesSearch,
    toFirstPage,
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

/** The rule keeping the events that run on these days. */
function toDateRule(dates: LinkDays): QueryFilterRule {
  return { field: DATE_FIELD, operator: "BETWEEN", values: [...dates] };
}

/** The link showing these days, from their first page. */
function toDatesSearch(
  previous: Readonly<CalendarSearch>,
  dates: LinkDays,
): CalendarSearch {
  const rules = readRules(previous.filtering?.rules);

  return {
    ...previous,
    filtering: { rules: [...rules, toDateRule(dates)] },
    pagination: toFirstPage(previous.pagination),
  };
}

/** The first page at the size held; none for the default size. */
function toFirstPage(
  pagination: CalendarSearch["pagination"],
): CalendarSearch["pagination"] {
  return pagination && pagination.size !== DEFAULT_PAGE_SIZE
    ? { page: 1, size: pagination.size }
    : undefined;
}
