import type { PickModel } from "../../../../../components/calendar-query/query-cascader/query-cascader.types";
import type { UseParentRowResult } from "../use-parent-row/use-parent-row.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/** What the hook takes from the hooks beside it. */
export interface UseRowItemsDependencies {
  toParentItems: UseParentRowResult["toParentItems"];
}

/**
 * Holds toRowItems.
 */
export interface UseRowItemsResult {
  /**
   * The rows of a multi-pick list: radios for one pick, parent boxes.
   */
  toRowItems: (
    items: readonly CascaderNode[],
    model: PickModel,
    context: Readonly<{
      branchBoxes?: boolean | undefined;
      branchSplit?: boolean | undefined;
      onValueChange: (value: string[]) => void;
      parentBoxes?: boolean | undefined;
      radio?: boolean | undefined;
      value: readonly string[];
    }>,
  ) => CascaderNode[];
  // TODO: Declare what the hook returns.
}
