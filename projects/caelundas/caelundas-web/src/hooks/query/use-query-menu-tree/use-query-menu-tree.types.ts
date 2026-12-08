import type {
  NodeRelation,
  NodeState,
} from "../../../components/controls/node-menu/node-menu.types";
import type {
  ParentContext,
  PickModel,
} from "../../../components/controls/query-cascader/query-cascader.types";
import type { UseNodeMenuResult } from "../../controls/use-node-menu/use-node-menu.types";
import type { UseQueryMenuBoxResult } from "./hooks/use-query-menu-box/use-query-menu-box.types";
import type { UseQueryMenuItemsResult } from "./hooks/use-query-menu-items/use-query-menu-items.types";
import type { UseQueryMenuKeysResult } from "./hooks/use-query-menu-keys/use-query-menu-keys.types";
import type { UseQueryMenuPressResult } from "./hooks/use-query-menu-press/use-query-menu-press.types";
import type {
  QueryMenuRow,
  UseQueryMenuRowsResult,
} from "./hooks/use-query-menu-rows/use-query-menu-rows.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/** The hooks a tree's model builds on. */
export interface ModelTools {
  keys: UseQueryMenuKeysResult;
  nodeMenu: UseNodeMenuResult;
  press: UseQueryMenuPressResult;
  rows: UseQueryMenuRowsResult;
}

/** What a key does in the search box. */
export type QueryMenuKeyAction =
  | { kind: "close"; parent: string }
  | { kind: "highlight"; value: string | undefined }
  | { kind: "open"; value: string }
  | { kind: "press"; value: string };

/** What a key press reads: the rows, the highlight and the search. */
export interface QueryMenuKeyState {
  highlighted: string | undefined;
  items: readonly CascaderNode[];
  open: readonly string[];
  query: string;
  rows: readonly QueryMenuRow[];
}

/** The control at a row's head and what a press on it does. */
export interface QueryMenuRowControl {
  isRadio: boolean;
  /**
   * Picks the parent alone; absent when the row's own press picks.
   */
  onToggle: (() => void) | undefined;
  state: "checked" | "unchecked";
}

/** What a row draws beyond its name: control, count and ellipsis. */
export interface QueryMenuRowModel {
  control: QueryMenuRowControl | undefined;
  /**
   * The picked count beneath a branch, none at zero.
   */
  counts: string | undefined;
  ellipsis:
    | undefined
    | {
        onSelect: (relation: NodeRelation) => void;
        states: Record<NodeRelation, NodeState>;
      };
  isPicked: boolean;
}

/** How a tree picks: what its rows offer and what a press settles. */
export interface QueryMenuTreeContext {
  branchBoxes?: boolean | undefined;
  branchTags?: boolean | undefined;
  cascade: boolean;
  /**
   * Whether several rows can be picked, else one.
   */
  multiple: boolean;
  onValueChange: (value: string[]) => void;
  parentBoxes?: boolean | undefined;
  /**
   * Whether the controls are round radios.
   */
  radio?: boolean | undefined;
  /**
   * The picks a branch's ellipsis edits, when not the tree's own.
   */
  relationSelection?:
    | undefined
    | { onValueChange: (value: string[]) => void; value: readonly string[] };
  selectable?: ((node: CascaderNode) => boolean) | undefined;
  value: readonly string[];
  /**
   * What each branch's ellipsis does with its tags, such as Group.
   */
  verb?: string | undefined;
}

/** What a tree reads to draw its rows and settle a press. */
export interface QueryMenuTreeModel {
  /**
   * Whether an item is listed while searching: a leaf or a row that can be picked.
   */
  keep: (node: CascaderNode) => boolean;
  modelOf: (row: QueryMenuRow) => QueryMenuRowModel;
  /**
   * Picks the row, else opens or closes it when a branch.
   */
  pressRow: (row: QueryMenuRow, toggleOpen: () => void) => void;
}

/** What a tree reads once to draw every row. */
export interface TreeFacts {
  context: QueryMenuTreeContext;
  isPick: (node: CascaderNode) => boolean;
  model: PickModel;
  parentContext: ParentContext;
  relations: ReadonlyMap<string, Readonly<Record<NodeRelation, string[]>>>;
  selection: Readonly<{
    onValueChange: (value: string[]) => void;
    value: readonly string[];
  }>;
}

/**
 * What a menu's tree reads: its items, keys, picks, boxes and rows.
 */
export interface UseQueryMenuTreeResult
  extends
    UseQueryMenuBoxResult,
    UseQueryMenuItemsResult,
    UseQueryMenuKeysResult,
    UseQueryMenuPressResult,
    UseQueryMenuRowsResult {
  /**
   * What each row draws and what a press does, from the tree's picks.
   */
  createTreeModel: (
    items: readonly CascaderNode[],
    context: Readonly<QueryMenuTreeContext>,
  ) => QueryMenuTreeModel;
  /**
   * What a key does: moves the highlight, presses, opens or closes a row.
   */
  readKey: (
    key: string,
    state: Readonly<QueryMenuKeyState>,
  ) => QueryMenuKeyAction | undefined;
}
