import { useMemo } from "react";

import type {
  EventGroupField,
  EventGroupLevel,
} from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseLevelWantsResult } from "./use-level-wants.types";

// 🧩 Hook

/**
 * Works out which levels a pick of tags wants.
 */
export function useLevelWants(): UseLevelWantsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The ticked tags of a field, in tree order.
     */
    const pickTags = (
      field: EventGroupField,
      ticked: ReadonlySet<string>,
    ): string[] => {
      const tags: string[] = [];

      // A loop rather than a callback keeps the call stacks shallow.
      for (const value of field.values) {
        if (ticked.has(value.id) && !tags.includes(value.id)) {
          tags.push(value.id);
        }
      }

      return tags;
    };
    /**
     * The levels the ticked values ask for, by key.
     */
    const wantLevels = (
      value: readonly string[],
      fields: readonly EventGroupField[],
    ): Map<string, EventGroupLevel> => {
      const ticked = new Set(value);
      const wanted = new Map<string, EventGroupLevel>();

      for (const field of fields) {
        // Every tag ticked, a tag with tags beneath it too, is one group of the level, and nothing above or beneath it comes with it.
        const tags = pickTags(field, ticked);

        if (tags.length > 0) {
          wanted.set(`${field.id}||*`, { field: field.id, tags });
        } else if (ticked.has(field.id)) {
          wanted.set(`${field.id}|`, { field: field.id });
        }
      }

      return wanted;
    };

    return { wantLevels };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
