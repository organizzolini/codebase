// 🏷️ Types

import type {
  ChangedItem,
  CodometerChangeKind,
  CodometerChangeType,
} from "@codometer/interface";

/** What a configured type is called, and which changes it lists. */
export interface ChangeTypeName extends Pick<
  CodometerChangeType,
  "emoji" | "label" | "plural"
> {
  changes: readonly CodometerChangeKind[];
}

/** The table of changes, and the same table, line for line, naming nothing. */
export interface RenderedTable {
  table: string[];
  unnamedTable: string[];
}

/** What the table of changes is built from. */
export interface RenderTableArguments {
  items: readonly ChangedItem[];
  /** Where each name's file is linked; unset for no links. */
  pullRequestUrl: string | undefined;
  types: readonly ChangeTypeName[];
}

/** What the fold of types with no changes is built from. */
export interface RenderUnchangedArguments {
  items: readonly ChangedItem[];
  types: readonly ChangeTypeName[];
  /** Labels of types a failed file may hold items of. */
  unreadTypes: readonly string[];
}

/** What the line of other changed files is built from. */
export interface RenderUnlistedArguments {
  pullRequestUrl: string | undefined;
  unlisted: readonly string[];
}
