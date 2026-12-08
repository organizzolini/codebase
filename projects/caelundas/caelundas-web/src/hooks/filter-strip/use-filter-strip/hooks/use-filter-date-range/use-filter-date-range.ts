import { ChevronLeft, ChevronRight } from "lucide-react";
import { createElement } from "react";

import { DERIVED_FIELD_IDS } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.constants";
import { FilterFacetDateRange } from "../../../../../components/querying/query-bar/components/filter-strip/components/filter-facet-date-range/filter-facet-date-range";
import { useEventFilterTree } from "../../../use-event-filter-tree/use-event-filter-tree";
import { useFilterRules } from "../use-filter-rules/use-filter-rules";

import type {
  QueryFacetModel,
  QueryMenuModel,
} from "../../../../../components/controls/query-strip/query-strip.types";
import type { EventFilterQuery } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { FilterDateRange } from "../../../../../components/querying/query-bar/components/filter-strip/filter-strip.types";
import type { UseFilterDateRangeResult } from "./use-filter-date-range.types";

// 🧩 Hook

/**
 * Gives the date range as one pinned facet, back, the range button and forward, whose range button opens the picker and the Weekday menu.
 */
export function useFilterDateRange(): UseFilterDateRangeResult {
  // 🪝 Hooks
  const { listRules, removeRule, setValue } = useFilterRules();
  const { readRuleValues } = useEventFilterTree();

  // 🏗 Setup

  // 💪 Handlers
  const createWeekdayMenu: UseFilterDateRangeResult["createWeekdayMenu"] = (
    context,
  ) => {
    const { createValueMenu, fields, onChange, query } = context;
    const field = fields.find(
      (candidate) => candidate.id === DERIVED_FIELD_IDS.weekday,
    );

    const rule = listRules(query).find(
      (candidate) => candidate.path[0] === DERIVED_FIELD_IDS.weekday,
    );

    return field === undefined
      ? undefined
      : createValueMenu(
          field,
          rule === undefined ? [] : readRuleValues(rule),
          (value) => {
            const days = Array.isArray(value) ? value : [];
            let next: EventFilterQuery;

            if (rule === undefined) {
              next = {
                ...query,
                rules: [
                  ...query.rules,
                  {
                    id: `${field.id}-picked`,
                    operator: field.defaultOperator ?? "",
                    path: [field.id],
                    type: "rule",
                    value: days,
                  },
                ],
              };
            } else if (days.length === 0) {
              next = removeRule(query, rule.id);
            } else {
              next = setValue(query, rule.id, days);
            }

            if (rule !== undefined || days.length > 0) {
              onChange(next);
            }
          },
        );
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return { createDateFacet: toDateFacet, createWeekdayMenu };
}

// 🔏 Private Functions

/**
 * The facet of the days the layout shows: back, the range button, forward, and Today while the days shown leave it out.
 */
function toDateFacet(
  date: Readonly<FilterDateRange>,
  weekday: QueryMenuModel | undefined,
): QueryFacetModel {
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
        className: "min-w-0 truncate",
        key: "range",
        label: navigation.title,
        ...(picker === undefined
          ? {}
          : {
              panel: (close: () => void) =>
                createElement(FilterFacetDateRange, {
                  onClose: close,
                  picker,
                  weekday,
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
        : [{ key: "today", label: "Today", onPress: navigation.today }]),
    ],
  };
}
