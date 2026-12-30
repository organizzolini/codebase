import { useCallback } from "react";

import { PERIODS_BY_SLUG } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.constants";
import { DERIVED_KEY_FORMATS } from "../../use-layout-calendar-groups.constants";
import { useEventGroupKeys } from "../use-event-group-keys/use-event-group-keys";

import type { UseEventGroupTimeResult } from "./use-event-group-time.types";

// 🧩 Hook

/**
 * Writes the derived time keys events are grouped by as their headings.
 */
export function useEventGroupTime(): UseEventGroupTimeResult {
  // 🪝 Hooks
  const { ownerOfTimeKey } = useEventGroupKeys();

  // 🏗 Setup
  const formatTimeKey = useCallback(
    (key: string): string => {
      const owner = ownerOfTimeKey(key) ?? "";
      const period = PERIODS_BY_SLUG.get(owner);

      return period === undefined
        ? key
        : DERIVED_KEY_FORMATS[period](key.slice(owner.length + 1));
    },
    [ownerOfTimeKey],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { formatTimeKey };
}
