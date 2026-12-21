import type { QueryCatalogLink } from "../query-bar/query-bar.types";

// 🏷️ Types

/** What a key does in the tree: moves to a row, or presses the one it is on. */
export type QueryMenuKeyAction =
  | { kind: "move"; value: string }
  | { kind: "press" };

/** A row with the rows beneath it, which an open branch draws as a group. */
export interface QueryMenuNestedRow {
  children: QueryMenuNestedRow[];
  row: QueryMenuRow;
}

/** One row of a menu's tree; a node with children, or a lazy one, is a branch. */
export interface QueryMenuNode {
  children?: readonly QueryMenuNode[] | undefined;
  label: string;
  /**
   * A branch whose children are not loaded yet; expanding it calls `onExpand`.
   */
  lazy?: boolean | undefined;
  links?: readonly QueryCatalogLink[] | undefined;
  note?: string | undefined;
  value: string;
}

/** A row as drawn: its node and where it sits. */
export interface QueryMenuRow {
  depth: number;
  isBranch: boolean;
  isExpanded: boolean;
  node: QueryMenuNode;
  /**
   * The value of the branch this row sits under, if any.
   */
  parent: string | undefined;
}
