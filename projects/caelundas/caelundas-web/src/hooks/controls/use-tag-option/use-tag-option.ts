import {
  TAG_ALSO_UNDER,
  TAG_FOLDER,
} from "../../../components/controls/filter-tag-editor/filter-tag-editor.constants";

import type { TagOptionData } from "../../../components/controls/filter-tag-editor/event-filter-tag-tree.types";
import type { UseTagOptionResult } from "./use-tag-option.types";
import type { FilterOption } from "@codebase/presentation";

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
function readAlsoUnder(item: FilterOption): readonly string[] {
  return TAG_ALSO_UNDER.safeParse(item.data).data?.alsoUnder ?? [];
}

/**
 * Reads what a tag option carries beyond its label, or nothing for an option of another kind.
 */
function readData(item: FilterOption): TagOptionData | undefined {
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
function readDepth(item: FilterOption): number {
  return readData(item)?.depth ?? 0;
}

/**
 * Whether a tag option is a folder: listed to open its tags, but not offered to pick.
 */
function readFolder(item: FilterOption): boolean {
  return TAG_FOLDER.safeParse(item.data).data?.folder === true;
}

/**
 * Reads the name a tag's row shows: its own, or its label for an option that carries none.
 */
function readName(item: FilterOption): string {
  return readData(item)?.name ?? item.label;
}
