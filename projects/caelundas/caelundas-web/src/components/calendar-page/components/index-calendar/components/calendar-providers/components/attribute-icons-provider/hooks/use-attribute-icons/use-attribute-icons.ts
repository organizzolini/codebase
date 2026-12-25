import { useMemo } from "react";

import type { FacetFieldsFragment } from "../../../../../../../../../calendar-frame/events-api.types";
import type { UseAttributeIconsResult } from "./use-attribute-icons.types";

// 🧩 Hook

/**
 * Maps each field and value with an icon, by its id, across the facets.
 */
export function useAttributeIcons(
  facets: readonly FacetFieldsFragment[],
): UseAttributeIconsResult {
  // 🪝 Hooks
  const icons = useMemo(() => {
    const byId = new Map<string, string>();

    // Loops rather than mapping callbacks keep the call stacks shallow.
    for (const facet of facets) {
      if (typeof facet.icon === "string") {
        byId.set(facet.id, facet.icon);
      }

      for (const value of facet.values) {
        if (typeof value.icon === "string") {
          byId.set(value.id, value.icon);
        }
      }
    }

    return byId;
  }, [facets]);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { icons };
}
