import type { TagOptionData } from "./event-filter-tag-tree.types";
import type { FilterOption } from "@codebase/presentation";

// 🌎 Public Functions
/**
 * Reads what a tag option carries beyond its label, or nothing for an option
 * of another kind.
 */
export function readData(item: FilterOption): TagOptionData | undefined {
  const { data } = item;

  if (
    typeof data === "object" &&
    data !== null &&
    "depth" in data &&
    "name" in data &&
    typeof data.depth === "number" &&
    typeof data.name === "string"
  ) {
    return { depth: data.depth, name: data.name };
  }

  return undefined;
}

/**
 * Reads how deep a tag option sits, 0 for one with no depth.
 */
export function readDepth(item: FilterOption): number {
  return readData(item)?.depth ?? 0;
}

// 🔏 Private Functions
