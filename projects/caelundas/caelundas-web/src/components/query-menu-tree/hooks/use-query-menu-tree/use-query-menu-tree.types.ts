import type {
  ParentContext,
  PickModel,
  UseQueryMenuItemsResult,
} from "../../../calendar-page/components/index-calendar/hooks/use-query-menu-items/use-query-menu-items.types";
import type { ViewSearch } from "../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas";
import type { QueryMenuOptionChoice } from "../../components/query-menu-option-button-group/query-menu-option-button-group.types";
import type {
  NodeRelation,
  NodeState,
  UseNodeMenuResult,
} from "../use-node-menu/use-node-menu.types";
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

/** A row of button choices, one picked. */
export interface QueryMenuButtonsInput {
  kind: "buttons";
  /**
   * What the group is named by, for a screen reader.
   */
  label: string;
  onValueChange: (value: string) => void;
  options: readonly QueryMenuOptionChoice[];
  value: string;
}

/** A color picked in a panel, written as hexadecimal. */
export interface QueryMenuColorInput {
  kind: "color";
  onValueChange: (value: string) => void;
  value: string;
}

/** What replaces a row's box: a slider, buttons or a color picker. */
export type QueryMenuInput =
  | QueryMenuButtonsInput
  | QueryMenuColorInput
  | QueryMenuSliderInput;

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

/** The control at a row's head and its press. */
export interface QueryMenuRowControl {
  isRadio: boolean;
  /**
   * Picks the parent alone; absent when the row's own press picks.
   */
  onToggle: (() => void) | undefined;
  /**
   * Indeterminate when only some of the rows beneath a branch are picked.
   */
  state: "checked" | "indeterminate" | "unchecked";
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
  /**
   * The slider, buttons or picker drawn beneath the name, in place of a box.
   */
  input?: QueryMenuInput | undefined;
  isPicked: boolean;
  /** Link parameters the row navigates to when drawn as a link. */
  search?: undefined | ViewSearch;
}

/** A number set on a slider within its declared range. */
export interface QueryMenuSliderInput {
  kind: "slider";
  maximum: number;
  minimum: number;
  onValueChange: (value: number) => void;
  step: number;
  /**
   * Written after the number, such as degrees.
   */
  unit?: string | undefined;
  value: number;
}

/** How a tree picks: what its rows offer and settle. */
export interface QueryMenuTreeContext {
  branchBoxes?: boolean | undefined;
  branchTags?: boolean | undefined;
  cascade: boolean;
  /**
   * Rows by value that draw an input and are never picked.
   */
  inputs?: Readonly<Record<string, QueryMenuInput>> | undefined;
  /** Link parameters each row navigates to, keyed by value. */
  links?: Readonly<Record<string, ViewSearch>> | undefined;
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
  links: Readonly<Record<string, ViewSearch>>;
  model: PickModel;
  parentContext: ParentContext;
  relations: ReadonlyMap<string, Readonly<Record<NodeRelation, string[]>>>;
  selection: Readonly<{
    onValueChange: (value: string[]) => void;
    value: readonly string[];
  }>;
}

/**
 * What a menu's tree reads: its items, keys, picks and rows.
 */
export interface UseQueryMenuTreeResult
  extends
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
