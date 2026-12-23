import type { QueryCatalogLink } from "../query-bar/query-bar.types";
import type { KeyboardEvent, ReactElement, ReactNode } from "react";

// 🏷️ Types

/** What a branch's ellipsis menu reads and edits. */
export interface QueryMenuEllipsis {
  limit: QueryMenuLimit | undefined;
  onValueChange: (value: string[]) => void;
  picked: readonly string[];
  /** What the menu does with what it takes, as "Filter". */
  verb: string;
}

/** A key moves to a row, ticks its box or presses it. */
export type QueryMenuKeyAction =
  | { key: string; kind: "move" }
  | { kind: "check" }
  | { kind: "press" };

/** Which picks a cap rules out, and why. */
export interface QueryMenuLimit {
  /** Whether picking an unpicked value would pass the cap. */
  blocks: (value: string) => boolean;
  reason: string;
}

/** A row and its nested rows, drawn as a group. */
export interface QueryMenuNestedRow {
  children: QueryMenuNestedRow[];
  row: QueryMenuRow;
}

/** One menu row; children or lazy make it a branch. */
export interface QueryMenuNode {
  /**
   * A branch's own box, picking its value, or with "leaves" every leaf beneath.
   */
  checkable?: "leaves" | boolean | undefined;
  children?: readonly QueryMenuNode[] | undefined;
  /** A branch open when the menu mounts, which can be closed. */
  defaultOpen?: boolean | undefined;
  /** Listed, never picked or opened; so is all beneath. */
  disabled?: boolean | undefined;
  /** Drawn before the label, hidden from screen readers. */
  icon?: ReactNode;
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
  /** A branch with no ellipsis menu. */
  plain?: boolean | undefined;
  /** A round radio in a multiple tree; the caller settles the set. */
  radio?: boolean | undefined;
  /** An element, as a link, that a leaf is drawn inside. */
  render?: ReactElement | undefined;
  /**
   * Said beneath the open branch while it has no children.
   */
  status?: string | undefined;
  /** Muted text at the right, in place of the picked count. */
  trailing?: string | undefined;
  value: string;
}

/** A row as drawn: its node and where it sits. */
export interface QueryMenuRow {
  depth: number;
  isBranch: boolean;
  /** Whether it, or a branch above, is disabled. */
  isDisabled?: boolean | undefined;
  isExpanded: boolean;
  /**
   * Where the row sits: the values from the root to it.
   */
  key: string;
  node: QueryMenuNode;
  /**
   * The key of the branch this row sits under, if any.
   */
  parent: string | undefined;
}

/** Shared by every row: tab stop, picks, keys and presses. */
export interface QueryOptionTree {
  /**
   * The key of the row holding the tree's one tab stop.
   */
  active: string | undefined;
  /**
   * What branches' ellipsis menus share, when they have them.
   */
  ellipsis?: QueryMenuEllipsis | undefined;
  /**
   * Whether a row cannot be picked, disabled or past a cap.
   */
  isBlocked: (row: QueryMenuRow) => boolean;
  /**
   * Whether several leaves can be picked, so a box and a check, else a radio.
   */
  multiple: boolean;
  /**
   * Picks from a branch's box.
   */
  onCheck: (row: QueryMenuRow) => void;
  onFocus: (key: string) => void;
  onKeyDown: (event: KeyboardEvent<HTMLElement>, row: QueryMenuRow) => void;
  /**
   * Picks a leaf, or opens and closes a branch.
   */
  onPress: (row: QueryMenuRow) => void;
  picked: readonly string[];
}
