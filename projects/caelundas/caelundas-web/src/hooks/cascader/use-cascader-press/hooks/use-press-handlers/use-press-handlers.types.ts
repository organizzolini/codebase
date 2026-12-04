import type { PickModel } from "../../../../../components/calendar-query/query-cascader/query-cascader.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * Settles a press on a row, keeping parent picks.
 */
export interface UsePressHandlersResult {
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
   * The picks with each earlier pick of a parent put back.
   */
  keepParentPicks: (
    settled: readonly string[],
    previous: readonly string[],
    items: readonly CascaderNode[],
  ) => string[];
  // TODO: Declare what the hook returns.
}
