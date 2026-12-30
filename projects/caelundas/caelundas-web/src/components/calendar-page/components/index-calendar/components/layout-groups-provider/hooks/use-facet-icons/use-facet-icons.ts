import { useCallback } from "react";

import {
  DERIVED_PERIOD_ICONS,
  PERIODS_BY_SLUG,
} from "../../../../../../../query-bar/hooks/use-group-query/event-groups.constants";

import type { UseFacetIconsResult } from "./use-facet-icons.types";

// 🧩 Hook

/**
 * Names the icon of each grouping facet's field.
 */
export function useFacetIcons(): UseFacetIconsResult {
  // 🪝 Hooks

  // 🏗 Setup
  // The icon of each grouping facet's field, for a derived field such as a period.
  const getFacetIcons = useCallback(
    (facetsKey: string): (string | undefined)[] => {
      const icons: (string | undefined)[] = [];

      for (const field of facetsKey === "" ? [] : facetsKey.split("|")) {
        const period = PERIODS_BY_SLUG.get(field);

        icons.push(period && DERIVED_PERIOD_ICONS[period]);
      }

      return icons;
    },
    [],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { getFacetIcons };
}
