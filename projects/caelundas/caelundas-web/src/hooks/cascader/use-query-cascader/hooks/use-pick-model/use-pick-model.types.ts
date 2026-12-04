import type { PickModel } from "../../../../../components/calendar-query/query-cascader/query-cascader.types";
import type { UseCascaderAncestorsResult } from "../use-cascader-ancestors/use-cascader-ancestors.types";
import type { UseCascaderHiddenResult } from "../use-cascader-hidden/use-cascader-hidden.types";
import type { UseCascaderOrderResult } from "../use-cascader-order/use-cascader-order.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/** What the hook takes from the hooks beside it. */
export interface UsePickModelDependencies {
  findFullBranches: UseCascaderAncestorsResult["findFullBranches"];
  listPostOrder: UseCascaderOrderResult["listPostOrder"];
  settleFullBranches: UseCascaderHiddenResult["settleFullBranches"];
}

/**
 * Holds listBranchTargets, settleBranchPress, createPickModel.
 */
export interface UsePickModelResult {
  /**
   * How a multi-pick list settles picks.
   */
  createPickModel: (
    items: readonly CascaderNode[],
    context: Readonly<{
      branchBoxes: boolean | undefined;
      canPick: (node: CascaderNode) => boolean;
      selection: PickModel["selectable"];
      value: readonly string[];
    }>,
  ) => PickModel;
  // TODO: Declare what the hook returns.
}
