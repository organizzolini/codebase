import { useMemo } from "react";

import { TAG_PATH_SEPARATOR } from "../../../../../components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.constants";

import type {
  CalendarEventGroupKey,
  CalendarEventRecord,
} from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { UseGroupKeysResult } from "./use-group-keys.types";

// 🧩 Hook

/**
 * Finds the key an event is grouped under.
 */
export function useGroupKeys(): UseGroupKeysResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** Finds the deepest group key an event falls under. */
    const findDeepestKey = (
      keys: readonly CalendarEventGroupKey[],
    ): CalendarEventGroupKey | undefined => {
      let deepest: CalendarEventGroupKey | undefined;
      let most = -1;

      for (const key of keys) {
        const names = (key.path ?? "").split(TAG_PATH_SEPARATOR).length;

        if (names > most) {
          deepest = key;
          most = names;
        }
      }

      return deepest;
    };
    const getDominantColor = (
      events: readonly CalendarEventRecord[],
    ): string | undefined => {
      const counts = new Map<string, number>();
      let best: string | undefined;
      let bestCount = 0;

      for (const event of events) {
        if (event.color !== null) {
          const count = (counts.get(event.color) ?? 0) + 1;

          counts.set(event.color, count);

          if (count > bestCount) {
            best = event.color;
            bestCount = count;
          }
        }
      }

      return best;
    };
    const getRootPlace = (
      key: CalendarEventGroupKey | undefined,
      roots: ReadonlyMap<string, number> | undefined,
    ): number => {
      // The root is the path's first name; a key with no path has its label.
      const root = `${key?.path ?? key?.label}`
        .split(TAG_PATH_SEPARATOR, 1)
        .join("");

      return roots?.get(root) ?? Number.POSITIVE_INFINITY;
    };
    const getPrimaryKey = (
      event: CalendarEventRecord,
      options: Readonly<{
        isDefault: boolean;
        level: number;
        picksTags?: boolean;
        roots: ReadonlyMap<string, number> | undefined;
      }>,
    ): CalendarEventGroupKey | undefined => {
      const { isDefault, level, picksTags, roots } = options;
      const keys = event.groups[level] ?? [];
      let best: CalendarEventGroupKey | undefined;
      let bestOrder = Number.POSITIVE_INFINITY;

      for (const key of isDefault && roots !== undefined ? keys : []) {
        const order = getRootPlace(key, roots);

        if (order < bestOrder) {
          best = key;
          bestOrder = order;
        }
      }

      if (picksTags === true) {
        return findDeepestKey(keys);
      }

      return best ?? keys[0];
    };

    return { getDominantColor, getPrimaryKey, getRootPlace };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
