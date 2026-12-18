import type {
  PickModel,
  UseQueryMenuItemsResult,
} from "../../../../../calendar-page/components/index-calendar/hooks/use-query-menu-items/use-query-menu-items.types";
import type { UseQueryMenuParentResult } from "./hooks/use-query-menu-parent/use-query-menu-parent.types";
import type { UseQueryMenuPicksResult } from "./hooks/use-query-menu-picks/use-query-menu-picks.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/** The hooks a press hook builds on. */
export type CascaderTools = UseQueryMenuItemsResult &
  UseQueryMenuParentResult &
  UseQueryMenuPicksResult;

/**
 * What a list does on a pick, and how it reads picks.
 */
export interface UseQueryMenuPressResult {
  /**
   * What a change of values does: picks as the model settles them.
   */
  createPressHandlers: (
    context: Readonly<{
      items: readonly CascaderNode[];
      model: PickModel;
      onValueChange: (value: string[]) => void;
      parentBoxes: boolean | undefined;
      value: readonly string[];
    }>,
  ) => { handleValueChange: (next: string[]) => void };
  /**
   * How a list settles picks when a branch box is its own tag.
   */
  createTagPickModel: (
    context: Readonly<{
      canPick: (node: CascaderNode) => boolean;
      value: readonly string[];
    }>,
  ) => PickModel;
  /**
   * The picks with each earlier pick of a parent put back.
   */
  keepParentPicks: (
    settled: readonly string[],
    previous: readonly string[],
    items: readonly CascaderNode[],
  ) => string[];
  /**
   * Each branch's rows that can be picked: children, descendants and leaves.
   */
  listBranchRelations: UseQueryMenuParentResult["listBranchRelations"];
  /**
   * A parent's box state: ticked when the parent itself is picked.
   */
  toBoxState: UseQueryMenuParentResult["toBoxState"];
  /**
   * The picks after a press on a parent's box.
   */
  toggleParentBox: UseQueryMenuParentResult["toggleParentBox"];
  /**
   * How the list reads and settles picks: branch box as tag or leaves, or plain.
   */
  toPickModel: (
    items: readonly CascaderNode[],
    context: Readonly<{
      branchBoxes: boolean | undefined;
      branchTags: boolean | undefined;
      cascade: boolean;
      parentBoxes?: boolean | undefined;
      selectable: ((node: CascaderNode) => boolean) | undefined;
      value: readonly string[];
    }>,
  ) => PickModel;
}
