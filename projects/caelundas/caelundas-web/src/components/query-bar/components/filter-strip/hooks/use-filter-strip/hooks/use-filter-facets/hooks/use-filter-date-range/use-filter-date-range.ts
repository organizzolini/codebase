import { ChevronLeft, ChevronRight } from "lucide-react";
import { createElement } from "react";

import { FilterFacetDateRange } from "../../../../../../components/filter-facet-date-range/filter-facet-date-range";

import type { QueryFacetModel } from "../../../../../../../query-strip/query-strip.types";
import type { FilterDateRange } from "../../../../../../filter-strip.types";
import type { UseFilterDateRangeResult } from "./use-filter-date-range.types";

// 🧩 Hook

/**
 * Gives the date range as one pinned facet, back, the range button and forward, whose range button opens the picker.
 */
export function useFilterDateRange(): UseFilterDateRangeResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { createDateFacet: toDateFacet };
}

// 🔏 Private Functions

/**
 * The facet of the days the layout shows: back, the range button, forward, and Today while the days shown leave it out.
 */
function toDateFacet(date: Readonly<FilterDateRange>): QueryFacetModel {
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
              className: "shrink-0",
              key: "today",
              label: "Today",
              onPress: navigation.today,
            },
          ]),
    ],
  };
}
