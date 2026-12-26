import { ChevronLeft, ChevronRight } from "lucide-react";
import { createElement } from "react";

import {
  fitScale,
  framedDay,
} from "../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { toQueryRules } from "../../hooks/use-calendar-query/use-calendar-query.utilities";
import { DATE_FIELD } from "../../query-string.constants";

import { DateFacet } from "./date-facet";

import type { FilterRule } from "../../../calendar-frame/events-api.types";
import type { CalendarSearch } from "../../hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type {
  LayoutName,
  TimelineScale,
} from "../../hooks/use-layout-parameters/layout-names.types";
import type { FilterDateRange } from "./date-facet.types";
import type { QueryFacetModel, QueryFilterRule } from "@codebase/presentation";

// 🌎 Public Functions

/** The link's days: its date rule's ends, or nothing. */
export function readDates(
  filter: readonly FilterRule[] | undefined,
): readonly [string, string] | undefined {
  // A loop rather than a callback keeps the call stacks shallow.
  for (const { field, values } of filter ?? []) {
    const [first, last] = values;

    if (field === DATE_FIELD && first !== undefined && last !== undefined) {
      return [first, last];
    }
  }

  return undefined;
}

/** What a shown layout takes of the link's days: the day it opens on, a range's last and scale. */
export function readDateView(
  filter: readonly FilterRule[] | undefined,
  layout: LayoutName | undefined,
): Readonly<{ day?: string; lastDay?: string; scale?: TimelineScale }> {
  const dates = readDates(filter);

  if (dates === undefined) return {};

  const [first, lastDay] = dates;
  const isCalendar =
    layout === "calendar-day" ||
    layout === "calendar-week" ||
    layout === "calendar-month" ||
    layout === "calendar-year";

  return isCalendar
    ? { day: framedDay(dates) }
    : { day: first, lastDay, scale: fitScale(dates) };
}

/** The link's rules but the days: what the strips and the reads take. */
export function readRules(
  filter: readonly FilterRule[] | undefined,
): FilterRule[] {
  return filter?.filter(({ field }) => field !== DATE_FIELD) ?? [];
}

/**
 * The facet of the days the layout shows: back, the range button, forward, and Today while the days shown leave it out.
 */
export function toDateFacet(date: Readonly<FilterDateRange>): QueryFacetModel {
  const { navigation, picker } = date;

  return {
    icon: createElement(ChevronLeft, { "aria-hidden": true }),
    iconOnly: true,
    key: "date",
    label: "Previous",
    onPress: navigation.prev,
    pinned: true,
    segments: [
      {
        key: "range",
        label: navigation.title,
        ...(picker === undefined
          ? {}
          : {
              panel: (close: () => void) =>
                createElement(DateFacet, {
                  onClose: close,
                  picker,
                }),
            }),
      },
      {
        icon: createElement(ChevronRight, { "aria-hidden": true }),
        iconOnly: true,
        key: "next",
        label: "Next",
        onPress: navigation.next,
      },
      ...(navigation.isToday === true
        ? []
        : [
            {
              key: "today",
              label: "Today",
              onPress: navigation.today,
            },
          ]),
    ],
  };
}

/** The rule keeping the events that run on these days. */
export function toDateRule(dates: readonly [string, string]): FilterRule {
  return { field: DATE_FIELD, operator: "BETWEEN", values: [...dates] };
}

/** The link showing these days, from their first page. */
export function toDatesSearch(
  previous: Readonly<CalendarSearch>,
  dates: readonly [string, string],
): CalendarSearch {
  const rules = previous.filter?.filter(({ field }) => field !== DATE_FIELD);

  return {
    ...previous,
    filter: [...(rules ?? []), toDateRule(dates)],
    page: undefined,
  };
}

/** A link's rules as the strips' state spells them, apart from its days. */
export function toFilterEdit(filter: readonly FilterRule[]): Readonly<{
  dates: null | readonly [string, string];
  rules: QueryFilterRule[];
}> {
  return {
    dates: readDates(filter) ?? null,
    rules: toQueryRules(readRules(filter)),
  };
}

// 🔏 Private Functions
