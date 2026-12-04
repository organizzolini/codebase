import { useMemo } from "react";

import { KEY_FORMATS_BY_FIELD } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/components/event-group-labels/event-group-labels.constants";
import {
  NATURAL_COLLATOR,
  PATH_SEPARATOR,
} from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/components/event-group-order/event-group-order.constants";

import type { UseGroupNamesResult } from "./use-group-names.types";

// 🧩 Hook

/**
 * Orders names the way people read them, digits as numbers.
 */
export function useGroupNames(): UseGroupNamesResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Orders text alphanumerically a name at a time along a path.
     */
    const compareNatural = (left: string, right: string): number => {
      const rightNames = right.split(PATH_SEPARATOR);

      for (const [index, name] of left.split(PATH_SEPARATOR).entries()) {
        const other = rightNames[index];

        if (other === undefined) {
          return 1;
        }

        const order = NATURAL_COLLATOR.compare(name, other);

        if (order !== 0) {
          return order;
        }
      }

      return left.split(PATH_SEPARATOR).length === rightNames.length ? 0 : -1;
    };

    /**
     * Writes a derived group key as a heading reads it.
     */
    const formatDerivedKey = (field: string, key: string): string => {
      const format = KEY_FORMATS_BY_FIELD.get(field);

      return format === undefined ? key : format(key);
    };

    return { compareNatural, formatDerivedKey };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
