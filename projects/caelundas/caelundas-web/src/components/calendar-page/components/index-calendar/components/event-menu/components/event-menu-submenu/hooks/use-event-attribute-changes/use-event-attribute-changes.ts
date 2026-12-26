import { useCallback } from "react";

import type { EventQueryItem } from "../../../../event-menu.types";
import type { UseEventAttributeChangesResult } from "./use-event-attribute-changes.types";

// 🧩 Hook

/**
 * Gives the diff of an attribute picker's selection against an event menu's rows.
 */
export function useEventAttributeChanges(): UseEventAttributeChangesResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const toEventAttributeChanges = useCallback(
    (
      items: readonly EventQueryItem[],
      next: readonly string[],
    ): { checked: boolean; id: string }[] => {
      const changes = new Map<string, { checked: boolean; id: string }>();

      for (const item of items) {
        const checked = next.includes(item.id);

        if (item.checked !== checked && item.disabled !== true) {
          changes.set(item.id, { checked, id: item.id });
        }
      }

      return [...changes.values()];
    },
    [],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { toEventAttributeChanges };
}
