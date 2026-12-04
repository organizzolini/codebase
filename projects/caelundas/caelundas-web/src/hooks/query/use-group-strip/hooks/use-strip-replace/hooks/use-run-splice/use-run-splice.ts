import { useMemo } from "react";

import type { EventGroupLevel } from "../../../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseRunSpliceResult } from "./use-run-splice.types";

// 🧩 Hook

/**
 * Joins and trims the runs spliced into a grouping.
 */
export function useRunSplice(): UseRunSpliceResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The replacement joined with tags other levels hold.
     */
    const withJoined = (
      replacement: EventGroupLevel,
      grouping: readonly EventGroupLevel[],
      levels: readonly number[],
    ): EventGroupLevel => {
      if (replacement.tags === undefined) {
        return replacement;
      }

      const tags = [...replacement.tags];

      for (const [index, level] of grouping.entries()) {
        if (!levels.includes(index) && level.field === replacement.field) {
          for (const tag of level.tags ?? []) {
            if (!tags.includes(tag)) {
              tags.push(tag);
            }
          }
        }
      }

      return { ...replacement, tags };
    };
    /**
     * The level once no replacement holds its tag root's tags.
     */
    const withoutAllMoved = (
      level: EventGroupLevel,
      moved: readonly EventGroupLevel[],
    ): EventGroupLevel | undefined => {
      for (const other of moved) {
        const twin =
          level.field === other.field &&
          level.parent === other.parent &&
          (level.tags === undefined) === (other.tags === undefined);

        if (twin || (other.tags !== undefined && level.field === other.field)) {
          return undefined;
        }
      }

      return level;
    };

    return { withJoined, withoutAllMoved };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
