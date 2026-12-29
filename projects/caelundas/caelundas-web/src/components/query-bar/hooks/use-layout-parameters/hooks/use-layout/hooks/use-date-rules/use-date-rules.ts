import { isRelativePeriod } from "@codebase/presentation";

import { fitScale } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { DATE_FIELD } from "../../../../../../query-string.constants";
import { DEFAULT_TIMELINE_SCALE } from "../../../../layout-names.constants";
import { readDates, readRules } from "../../date-rules.utilities";

import type { TimelineScale } from "../../../../layout-names.types";
import type { CalendarSearch } from "../../../use-layout-query/calendar-search.types";
import type { LinkDays } from "../../use-layout.types";
import type { UseDateRulesResult } from "./use-date-rules.types";
import type { QueryFilterRule } from "@codebase/presentation";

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
    readTimelineScale,
    toDateRule,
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

/** The timeline's scale over the link's days. */
function readTimelineScale(
  filter: readonly QueryFilterRule[] | undefined,
): TimelineScale {
  const dates = readDates(filter);

  return dates === undefined ? DEFAULT_TIMELINE_SCALE : fitScale(dates);
}

/** The rule keeping the events that run on these days. */
function toDateRule(dates: LinkDays): QueryFilterRule {
  return { field: DATE_FIELD, operator: "BETWEEN", values: [...dates] };
}

/** The link showing these days. */
function toDatesSearch(
  previous: Readonly<CalendarSearch>,
  dates: LinkDays,
): CalendarSearch {
  const rules = readRules(previous.filtering?.rules);

  return {
    ...previous,
    filtering: { rules: [...rules, toDateRule(dates)] },
  };
}
