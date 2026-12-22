import type { QueryCatalogLink } from "../query-bar/query-bar.types";

// 🏷️ Types

/** A key moves to a row, ticks its box or presses it. */
export type QueryMenuKeyAction =
  | { kind: "check" }
  | { kind: "move"; value: string }
  | { kind: "press" };

/** A row and its nested rows, drawn as a group. */
export interface QueryMenuNestedRow {
  children: QueryMenuNestedRow[];
  row: QueryMenuRow;
}

/** One menu row; children or lazy make it a branch. */
export interface QueryMenuNode {
  /**
   * A branch with its own box, which picks the branch's value.
   */
  checkable?: boolean | undefined;
  children?: readonly QueryMenuNode[] | undefined;
  label: string;
  /**
   * A branch whose children are not loaded yet; expanding it calls `onExpand`.
   */
  lazy?: boolean | undefined;
  links?: readonly QueryCatalogLink[] | undefined;
  note?: string | undefined;
  /**
   * A branch with something picked beneath that it may not list.
   */
  partial?: boolean | undefined;
  /**
   * Said beneath the open branch while it has no children.
   */
  status?: string | undefined;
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
