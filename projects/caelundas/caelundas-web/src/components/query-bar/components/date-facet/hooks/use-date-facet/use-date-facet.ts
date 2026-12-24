import { ChevronLeft, ChevronRight } from "lucide-react";
import { createElement } from "react";

import { DateFacet } from "../../date-facet";

import type { FilterDateRange } from "../../date-facet.types";
import type { UseDateFacetResult } from "./use-date-facet.types";
import type { QueryFacetModel } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives the date range as one pinned facet, back, the range button and forward, whose range button opens the picker.
 */
export function useDateFacet(): UseDateFacetResult {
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
