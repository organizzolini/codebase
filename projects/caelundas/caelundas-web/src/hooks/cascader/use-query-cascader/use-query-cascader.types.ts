import type { PickModel } from "../../../components/calendar-query/query-cascader/query-cascader.types";
import type { UseCascaderOrderResult } from "./hooks/use-cascader-order/use-cascader-order.types";
import type { CascaderNode } from "@codebase/presentation";
import type { KeyboardEvent } from "react";

// 🏷️ Types

/**
 * Settles the cascader's picks, rows, expansion and keys.
 */
export interface UseQueryCascaderResult {
  /**
   * Left closes an open row, else moves to and closes its parent.
   */
  closeParentOnLeft: (
    event: KeyboardEvent<HTMLDivElement>,
    context: Readonly<{
      current: readonly string[];
      items: readonly CascaderNode[];
      update: (expanded: string[]) => void;
    }>,
  ) => void;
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
  /**
   * The values of the branches above each picked row, outermost first.
   */
  findAncestorValues: (
    items: readonly CascaderNode[],
    picked: readonly string[],
  ) => string[];
  /**
   * The row of a value, searched through every branch, or nothing.
   */
  findCascaderItem: (
    items: readonly CascaderNode[],
    value: string,
  ) => CascaderNode | undefined;
  /**
   * The branches shown ticked though their own value is not picked: those.
   */
  findFullBranches: (
    items: readonly CascaderNode[],
    value: readonly string[],
    isOffered: (node: CascaderNode) => boolean,
  ) => Set<string>;
  /**
   * What Left does on a row: close it when open.
   */
  findLeftTarget: (
    items: readonly CascaderNode[],
    expanded: readonly string[],
    position: number,
  ) => undefined | { parent: string; steps: number };
  /**
   * The values after a change.
   */
  keepHiddenValues: (
    next: readonly string[],
    previous: readonly string[],
    items: readonly CascaderNode[],
  ) => string[];
  /**
   * The branches open before any press: those the owner holds.
   */
  listOpenBranches: (
    expanded: readonly string[] | undefined,
    defaultExpanded: readonly string[] | undefined,
  ) => string[];
  /**
   * Every node of the trees, each after the nodes beneath it.
   */
  listPostOrder: (items: readonly CascaderNode[]) => CascaderNode[];
  /**
   * The expansion props: always controlled by the owner's state.
   */
  resolveExpansion: (
    mode: "columns" | "drill" | "tree",
    context: Readonly<{
      current: readonly string[];
      defaultExpanded: readonly string[] | undefined;
      expanded: readonly string[] | undefined;
      onExpandedChange: ((expanded: string[]) => void) | undefined;
      update: (expanded: string[]) => void;
    }>,
  ) => ReturnType<UseCascaderOrderResult["toExpansion"]>;
  /**
   * Which rows can be picked: the ones named.
   */
  resolveSelectable: (
    cascade: boolean,
    selectable: ((node: CascaderNode) => boolean) | undefined,
  ) => "any" | "leaf" | ((node: CascaderNode) => boolean);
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
  /**
   * The cascader's expansion props, leaving out the ones not given.
   */
  toExpansion: (
    defaultExpanded: readonly string[] | undefined,
    expanded: readonly string[] | undefined,
    onExpandedChange: ((expanded: string[]) => void) | undefined,
  ) => {
    defaultExpanded?: string[];
    expanded?: string[];
    onExpandedChange?: (expanded: string[]) => void;
  };
  /**
   * The rows marked to draw round radios, every branch beneath them too.
   */
  toRadioItems: (items: readonly CascaderNode[]) => CascaderNode[];
  /**
   * The rows a list draws: the items.
   */
  toRows: (
    items: readonly CascaderNode[],
    radio: boolean | undefined,
  ) => CascaderNode[];
  // TODO: Declare what the hook returns.
}
