import { KEY_FORMATS_BY_FIELD } from "../../../components/querying/query-bar/components/group-strip/components/event-group-labels/event-group-labels.constants";

import type { UseEventGroupLabelsResult } from "./use-event-group-labels.types";

// 🧩 Hook

/**
 * Gives the event group labels functions.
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
  const format = KEY_FORMATS_BY_FIELD.get(field);

  return format === undefined ? key : format(key);
}
