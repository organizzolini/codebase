import type { EventFilterOption } from "../../../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.types";
import type { UseTagOptionResult } from "./use-tag-option.types";

// 🧩 Hook

/**
 * Reads what a tag option carries beyond its label: its depth.
 */
export function useTagOption(): UseTagOptionResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { readDepth };
}

// 🔏 Private Functions

/**
 * Reads how deep a tag option sits, 0 for one with no depth.
 */
function readDepth(item: EventFilterOption): number {
  const { data } = item;

  return typeof data === "object" &&
    data !== null &&
    "depth" in data &&
    typeof data.depth === "number"
    ? data.depth
    : 0;
}
