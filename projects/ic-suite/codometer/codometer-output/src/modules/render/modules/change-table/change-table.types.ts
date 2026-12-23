// 🏷️ Types

import type { ChangedItem, CodometerChangeType } from "@codometer/interface";

/** What a configured type is called in the table. */
export type ChangeTypeName = Pick<
  CodometerChangeType,
  "emoji" | "label" | "plural"
>;

/** What the table of changes is built from. */
export interface RenderTableArguments {
  items: readonly ChangedItem[];
  /** Where each name's file is linked; unset for no links. */
  pullRequestUrl: string | undefined;
  types: readonly ChangeTypeName[];
}

/** What the line of other changed files is built from. */
export interface RenderUncoveredArguments {
  pullRequestUrl: string | undefined;
  uncovered: readonly string[];
}
