import type { QueryCatalogLink } from "../query-bar/query-bar.types";
import type { KeyboardEvent, ReactElement, ReactNode } from "react";

// 🏷️ Types

/** The modifier keys of a click or key. */
export type Modifiers = Record<
  "altKey" | "ctrlKey" | "metaKey" | "shiftKey",
  boolean
>;

/** A row of button choices, one picked. */
export interface QueryMenuButtonsInput {
  kind: "buttons";
  /**
   * What the group is named by, for a screen reader.
   */
  label: string;
  onValueChange: (value: string) => void;
  options: readonly QueryMenuInputOption[];
  value: string;
}

/** A color picked in a panel, written as hexadecimal. */
export interface QueryMenuColorInput {
  kind: "color";
  onValueChange: (value: string) => void;
  value: string;
}

/** One column: its rows, and the branch holding them, if any. */
export interface QueryMenuColumn {
  branch: QueryMenuRow | undefined;
  rows: QueryMenuRow[];
}

/** What a key does in a column: move, enter or leave. */
export type QueryMenuColumnAction =
  | QueryMenuKeyAction
  | { key: string; kind: "enter" }
  | { kind: "leave" };

/** Anything else a row holds, such as a caller's field. */
export interface QueryMenuContentInput {
  content: ReactNode;
  kind: "content";
}

/** The rows drawn, and whether a search left matches out. */
export interface QueryMenuDrawn {
  isCut: boolean;
  rows: QueryMenuRow[];
}

/** What a row holds: buttons, a color, a slider or other content. */
export type QueryMenuInput =
  | QueryMenuButtonsInput
  | QueryMenuColorInput
  | QueryMenuContentInput
  | QueryMenuSliderInput;

/** One button: what it says and the value it picks. */
export interface QueryMenuInputOption {
  /** Drawn before the label, hidden from screen readers. */
  icon?: ReactNode;
  label: string;
  value: string;
}

/** A key moves to a row, ticks its box or presses it. */
export type QueryMenuKeyAction =
  | { key: string; kind: "move" }
  | { kind: "check" }
  | { kind: "press" };

/** Which picks a cap rules out, and why. */
export interface QueryMenuLimit {
  /** Whether adding these unpicked values together would pass the cap. */
  blocks: (values: readonly string[]) => boolean;
  reason: string;
}

/** A row and its nested rows, drawn as a group. */
export interface QueryMenuNestedRow {
  children: QueryMenuNestedRow[];
  row: QueryMenuRow;
}

/** One menu row; children make it a branch. */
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
  /** The heading it is listed under, with its neighbors sharing one. */
  header?: string | undefined;
  /** Drawn before the label, hidden from screen readers. */
  icon?: ReactNode;
  /**
   * Drawn beneath the label in place of a box; never picked.
   */
  input?: QueryMenuInput | undefined;
  /** Searched, never shown. */
  keywords?: readonly string[] | undefined;
  label: string;
  links?: readonly QueryCatalogLink[] | undefined;
  note?: string | undefined;
  /** What a press does to a leaf with no box, never picked. */
  onPress?: (() => void) | undefined;
  /**
   * A branch with something picked beneath that it may not list.
   */
  partial?: boolean | undefined;
  /** A round radio in a multiple tree; the caller settles the set. */
  radio?: boolean | undefined;
  /** An element, as a link, that a leaf is drawn inside. */
  render?: ReactElement | undefined;
  /** Muted text at the right, in place of the picked count. */
  trailing?: string | undefined;
  value: string;
}

/** A row as drawn: its node and where it sits. */
export interface QueryMenuRow {
  depth: number;
  /** The header drawn above the first row it heads. */
  heading?: string | undefined;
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

/** A number set on a slider within its range. */
export interface QueryMenuSliderInput {
  kind: "slider";
  maximum: number;
  minimum: number;
  onValueChange: (value: number) => void;
  step: number;
  /** Written after the number. */
  unit?: string | undefined;
  value: number;
}

/** Shared by every row: tab stop, picks, keys and presses. */
export interface QueryOptionTree {
  /**
   * The key of the row holding the tree's one tab stop.
   */
  active: string | undefined;
  /** Draws rows for columns: no indent, notes in full, a branch's caret last. */
  columns?: boolean | undefined;
  /**
   * The key of the row the search box points to.
   */
  highlighted?: string | undefined;
  /** Starts each row's id. */
  idPrefix?: string | undefined;
  /**
   * Whether a row cannot be picked, disabled or past a cap.
   */
  isBlocked: (row: QueryMenuRow) => boolean;
  /**
   * Whether a cap rules out a branch's box, its row still opening.
   */
  isCapped?: ((row: QueryMenuRow) => boolean) | undefined;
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
