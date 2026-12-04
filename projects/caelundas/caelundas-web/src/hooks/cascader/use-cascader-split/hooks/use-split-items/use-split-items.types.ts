import type { UseSplitLevelResult } from "../../../use-split-level/use-split-level.types";
import type { UseToggleSplitResult } from "../use-toggle-split/use-toggle-split.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/** What the hook takes from the hooks beside it. */
export interface UseSplitItemsDependencies {
  countPicked: UseToggleSplitResult["countPicked"];
  toggleSplit: UseToggleSplitResult["toggleSplit"];
  toSplitLevel: UseSplitLevelResult["toSplitLevel"];
}

/**
 * Holds toSplitItems, uniqueLeaves.
 */
export interface UseSplitItemsResult {
  /**
   * The rows with each parent's split button drawn right of its box.
   */
  toSplitItems: (
    items: readonly CascaderNode[],
    context: Readonly<{
      leaves: ReadonlyMap<string, readonly string[]>;
      onValueChange: (value: string[]) => void;
      value: readonly string[];
    }>,
  ) => CascaderNode[];
  /**
   * The leaves beneath some rows, a tag.
   */
  uniqueLeaves: (
    children: readonly CascaderNode[],
    leaves: ReadonlyMap<string, readonly string[]>,
  ) => string[];
  // TODO: Declare what the hook returns.
}
