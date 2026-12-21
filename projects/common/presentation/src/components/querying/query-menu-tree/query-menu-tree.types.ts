import type { QueryCatalogLink } from "../query-bar/query-bar.types";

// 🏷️ Types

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
}
