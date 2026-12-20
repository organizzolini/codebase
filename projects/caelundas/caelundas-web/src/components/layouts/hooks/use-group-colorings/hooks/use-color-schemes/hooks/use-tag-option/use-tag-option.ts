import { TAG_ALSO_UNDER } from "../../../../../../../query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-filter-cascader/use-filter-cascader.constants";
import { TAG_NODE_DATA } from "../../../../../../../query-bar/hooks/use-group-strip-items/use-group-strip-items.constants";

import type { EventFilterOption } from "../../../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.types";
import type { TagOptionData, UseTagOptionResult } from "./use-tag-option.types";

// 🧩 Hook

/**
 * Reads what a tag option carries beyond its label: its depth, name, other parents, and whether it is a folder.
 */
export function useTagOption(): UseTagOptionResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { readAlsoUnder, readDepth, readFolder, readName };
}

// 🔏 Private Functions

/**
 * Reads the other parents of a tag listed under several, as paths from the root; none for a tag with one.
 */
function readAlsoUnder(item: EventFilterOption): readonly string[] {
  return TAG_ALSO_UNDER.safeParse(item.data).data?.alsoUnder ?? [];
}

/**
 * Reads what a tag option carries beyond its label, or nothing for an option of another kind.
 */
function readData(item: EventFilterOption): TagOptionData | undefined {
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
function readDepth(item: EventFilterOption): number {
  return readData(item)?.depth ?? 0;
}

/**
 * Whether a tag option is a folder: listed to open its tags, but not offered to pick.
 */
function readFolder(item: EventFilterOption): boolean {
  return TAG_NODE_DATA.safeParse(item.data).data?.folder === true;
}

/**
 * Reads the name a tag's row shows: its own, or its label for an option that carries none.
 */
function readName(item: EventFilterOption): string {
  return readData(item)?.name ?? item.label;
}
