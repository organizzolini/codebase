import type { LABELS } from "../../../components/calendar-query/query-cascader/query-cascader.constants";
import type {
  ParentContext,
  PickModel,
} from "../../../components/calendar-query/query-cascader/query-cascader.types";
import type { UseQueryCascaderResult } from "../use-query-cascader/use-query-cascader.types";
import type { CascaderNode } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🏷️ Types

/**
 * Builds the cascader's rows and handles its presses.
 */
export interface UseCascaderPressResult {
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
  /**
   * A parent's box state: ticked when the parent is itself picked.
   */
  toBoxState: (
    node: CascaderNode,
    context: Readonly<ParentContext>,
  ) => "checked" | "empty";
  /**
   * The chip right of a parent counting leaves picked over all.
   */
  toCountBadge: (picked: number, total: number) => ReactNode;
  /**
   * The picks after a press on a parent's box.
   */
  toggleParentBox: (
    node: CascaderNode,
    context: Readonly<ParentContext>,
  ) => string[];
  /**
   * The rows with a box at every parent's head.
   */
  toParentItems: (
    items: readonly CascaderNode[],
    context: Readonly<ParentContext>,
  ) => CascaderNode[];
  /**
   * How the list reads and settles picks.
   */
  toPickModel: (
    items: readonly CascaderNode[],
    context: Readonly<{
      branchBoxes: boolean | undefined;
      branchSplit: boolean | undefined;
      cascade: boolean;
      parentBoxes?: boolean | undefined;
      selectable: ((node: CascaderNode) => boolean) | undefined;
      value: readonly string[];
    }>,
  ) => PickModel;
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
  /**
   * The label of each disabled row, grayed and `aria-disabled`.
   */
  toRowLabel: (model: PickModel) => (node: CascaderNode) => ReactNode;
  /**
   * The properties every cascader of the list shares: its expansion, its search.
   */
  toSharedProperties: (
    context: Readonly<{
      current: readonly string[];
      defaultExpanded: readonly string[] | undefined;
      expanded: readonly string[] | undefined;
      indicator: boolean;
      mode: "columns" | "drill" | "tree";
      onExpandedChange: ((expanded: string[]) => void) | undefined;
      query: string;
      setQuery: (query: string) => void;
      update: (expanded: string[]) => void;
    }>,
  ) => {
    indicator: boolean;
    inline: true;
    inputValue: string;
    labels: typeof LABELS;
    maxHeight: string;
    onInputValueChange: (query: string) => void;
    onOpenChange: () => void;
    open: true;
    searchScope: "deep";
  } & ReturnType<UseQueryCascaderResult["resolveExpansion"]>;
  // TODO: Declare what the hook returns.
}
