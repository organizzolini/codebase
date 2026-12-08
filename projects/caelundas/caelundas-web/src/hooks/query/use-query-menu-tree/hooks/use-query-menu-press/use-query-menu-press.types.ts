import type { LABELS } from "../../../../../components/controls/query-cascader/query-cascader.constants";
import type { PickModel } from "../../../../../components/controls/query-cascader/query-cascader.types";
import type {
  CascaderExpansion,
  UseQueryMenuItemsResult,
} from "../use-query-menu-items/use-query-menu-items.types";
import type { UseQueryMenuParentResult } from "./hooks/use-query-menu-parent/use-query-menu-parent.types";
import type { UseQueryMenuPicksResult } from "./hooks/use-query-menu-picks/use-query-menu-picks.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/** The hooks a press hook builds on. */
export type CascaderTools = UseQueryMenuItemsResult &
  UseQueryMenuParentResult &
  UseQueryMenuPicksResult;

/**
 * The properties every cascader of a list shares.
 */
export type SharedProperties = CascaderExpansion & {
  indicator: boolean;
  inline: true;
  inputValue: string;
  labels: typeof LABELS;
  maxHeight: string;
  onInputValueChange: (query: string) => void;
  onOpenChange: () => void;
  open: true;
  searchScope: "deep";
};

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
  /**
   * The rows of a multi-pick list: radios, parent boxes, counts and menus.
   */
  toRowItems: (
    items: readonly CascaderNode[],
    model: PickModel,
    context: Readonly<{
      branchBoxes?: boolean | undefined;
      branchTags?: boolean | undefined;
      onValueChange: (value: string[]) => void;
      parentBoxes?: boolean | undefined;
      radio?: boolean | undefined;
      relationSelection?:
        | undefined
        | {
            onValueChange: (value: string[]) => void;
            value: readonly string[];
          };
      value: readonly string[];
      verb?: string | undefined;
    }>,
  ) => CascaderNode[];
  /**
   * The properties every cascader of the list shares.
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
  ) => SharedProperties;
}
