import { PERIODS_BY_SLUG } from "../../../../../../../../../query-bar/hooks/use-group-query/event-groups.constants";
import { DERIVED_KEY_FORMATS } from "../../../../../../../../components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.constants";

import type { UseEventGroupLabelsResult } from "./use-event-group-labels.types";

// 🧩 Hook

/**
 * Writes a derived group key as a heading reads it, such as "Q1 2026" or "3 PM".
 */
export function useEventGroupLabels(): UseEventGroupLabelsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { formatDerivedKey };
}

// 🔏 Private Functions

/**
 * Writes a derived group key as a heading reads it, such as "Q1 2026" or "3 PM"; other keys as they are.
 */
function formatDerivedKey(field: string, key: string): string {
  const period = PERIODS_BY_SLUG.get(field);

  return period === undefined ? key : DERIVED_KEY_FORMATS[period](key);
}
