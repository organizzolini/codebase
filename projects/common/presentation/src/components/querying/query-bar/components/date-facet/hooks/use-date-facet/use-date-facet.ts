import { ChevronLeft, ChevronRight } from "lucide-react";
import { createElement } from "react";

import { DateFacet } from "../../date-facet";

import type {
  QueryFacetModel,
  QueryFacetSegmentModel,
} from "../../../../../query-strip/query-strip.types";
import type { FilterDateRange } from "../../date-facet.types";
import type { UseDateFacetResult } from "./use-date-facet.types";

// 🧩 Hook

/**
 * Makes a strip's facet of the days shown.
 */
export function useDateFacet(): UseDateFacetResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { toDateFacet };
}

// 🔏 Private Functions

/**
 * The facet of the days shown: back, the range button, forward, and Today while the days shown leave it out.
 */
function toDateFacet(date: Readonly<FilterDateRange>): QueryFacetModel & {
  /** The range button first, which is always there. */
  segments: readonly [QueryFacetSegmentModel, ...QueryFacetSegmentModel[]];
} {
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
