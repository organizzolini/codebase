import { useMemo } from "react";

import type { ValuedAttribute } from "../../../../../../../../../calendar-frame/events-api.types";
import type { UseAttributeIconsResult } from "./use-attribute-icons.types";

// 🧩 Hook

/**
 * Maps each field and value with an icon, by its id, across the attributes.
 */
export function useAttributeIcons(
  valuedAttributes: readonly ValuedAttribute[],
): UseAttributeIconsResult {
  // 🪝 Hooks
  const icons = useMemo(() => {
    const byId = new Map<string, string>();

    // Loops rather than mapping callbacks keep the call stacks shallow.
    for (const valuedAttribute of valuedAttributes) {
      if (typeof valuedAttribute.icon === "string") {
        byId.set(valuedAttribute.id, valuedAttribute.icon);
      }

      for (const value of valuedAttribute.values) {
        if (typeof value.icon === "string") {
          byId.set(value.id, value.icon);
        }
      }
    }

    return byId;
  }, [valuedAttributes]);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { icons };
}
