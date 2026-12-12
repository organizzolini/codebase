import { useCallback } from "react";

import type { EventQueryItem } from "../../../../../components/events/event-menu/event-menu.types";
import type { UseEventTagChangesResult } from "./use-event-tag-changes.types";

// 🧩 Hook

/**
 * Gives the diff of a tag picker's selection against an event menu's rows.
 */
export function useEventTagChanges(): UseEventTagChangesResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const toEventTagChanges = useCallback(
    (
      items: readonly EventQueryItem[],
      next: readonly string[],
    ): { checked: boolean; id: string }[] => {
      const changes = new Map<string, { checked: boolean; id: string }>();

      for (const [index, item] of items.entries()) {
        const checked = next.includes(String(index));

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
  return { toEventTagChanges };
}
