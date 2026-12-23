import type { ChangeItem } from "../../../items/items.types";
import type { ChangeSet } from "../../../snapshots/snapshots.types";
import type { Decision } from "../decisions/decisions.types";
import type { ResolvedCodometerChanges } from "@codometer/input";

// 🏷️ Types

/** What `find` reads. */
export interface UncoveredArguments {
  changes: ChangeSet;
  configuration: ResolvedCodometerChanges;
  /** The decisions that became rows. */
  emitted: Decision[];
  /** Each side's items that can be read. */
  readable: { after: ChangeItem[]; before: ChangeItem[] };
  /** Files that failed to parse, under both their names. */
  unreadable: Set<string>;
}
