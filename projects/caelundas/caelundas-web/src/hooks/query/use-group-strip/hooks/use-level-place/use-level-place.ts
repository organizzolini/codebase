import { useMemo } from "react";

import { resolveEventGrouping } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.utilities";

import type {
  EventGroupField,
  EventGroupLevel,
} from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type {
  UseLevelPlaceProperties,
  UseLevelPlaceResult,
} from "./use-level-place.types";

// 🧩 Hook

/**
 * Places wanted levels into a grouping.
 */
export function useLevelPlace(
  properties: Readonly<UseLevelPlaceProperties>,
): UseLevelPlaceResult {
  // 🪝 Hooks
  const { wantLevels } = properties;

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * What tells one level from another: its field and parent.
     */
    const levelKey = (level: EventGroupLevel): string => {
      return `${level.field}|${level.parent ?? ""}${level.tags === undefined ? "" : "|*"}`;
    };
    /**
     * The index of the last level of a field.
     */
    const lastOfField = (
      levels: readonly EventGroupLevel[],
      field: string,
    ): number => {
      let last = -1;

      // A loop rather than a callback keeps the call stacks shallow.
      for (const [index, level] of levels.entries()) {
        if (level.field === field) {
          last = index;
        }
      }

      return last;
    };
    /**
     * Keeps wanted levels in place; a new one follows its field's last.
     */
    const placeLevels = (
      wanted: ReadonlyMap<string, EventGroupLevel>,
      grouping: readonly EventGroupLevel[],
    ): EventGroupLevel[] => {
      const kept: EventGroupLevel[] = [];
      const keptKeys = new Set<string>();

      for (const level of grouping) {
        const key = levelKey(level);
        const next = wanted.get(key);

        if (next !== undefined) {
          kept.push(next);
          keptKeys.add(key);
        }
      }

      for (const [key, level] of wanted) {
        if (!keptKeys.has(key)) {
          const last = lastOfField(kept, level.field);

          kept.splice(last === -1 ? kept.length : last + 1, 0, level);
        }
      }

      return kept;
    };
    /**
     * The grouping the ticked values mean: kept levels keep their place.
     */
    const toGrouping = (
      value: readonly string[],
      grouping: readonly EventGroupLevel[],
      fields: readonly EventGroupField[],
    ): EventGroupLevel[] => {
      return resolveEventGrouping(
        placeLevels(wantLevels(value, fields), grouping),
        fields,
      );
    };

    return { levelKey, toGrouping };
  }, [wantLevels]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
