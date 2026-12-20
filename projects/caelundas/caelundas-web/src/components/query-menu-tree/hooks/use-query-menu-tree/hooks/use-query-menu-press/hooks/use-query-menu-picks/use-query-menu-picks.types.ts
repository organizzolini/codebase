import type { PickModel } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-query-menu-items/use-query-menu-items.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * How a multi-pick list settles its picks.
 */
export interface UseQueryMenuPicksResult {
  /**
   * How a list settles picks: branch boxes pick or clear their rows.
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
  /**
   * The branches shown ticked though their own value is not picked.
   */
  findFullBranches: (
    items: readonly CascaderNode[],
    value: readonly string[],
    isOffered: (node: CascaderNode) => boolean,
  ) => Set<string>;
  /**
   * The values to keep after a change: full branches go back out.
   */
  settleFullBranches: (
    next: readonly string[],
    full: ReadonlySet<string>,
    context: Readonly<{
      isOffered: (node: CascaderNode) => boolean;
      items: readonly CascaderNode[];
    }>,
  ) => string[];
}
