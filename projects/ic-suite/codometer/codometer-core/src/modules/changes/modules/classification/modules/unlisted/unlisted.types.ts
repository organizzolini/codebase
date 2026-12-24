import type { TreeItem } from "../../../items/items.types";
import type { Branch } from "../../../snapshots/snapshots.types";
import type { Decision } from "../decisions/decisions.types";
import type { ResolvedCodometerChanges } from "@codometer/input";

// 🏷️ Types

/** What `find` reads. */
export interface UnlistedArguments {
  branch: Branch;
  /** The decisions that became rows. */
  emitted: Decision[];
  /** Each side's items that can be read. */
  readable: { after: TreeItem[]; before: TreeItem[] };
  settings: ResolvedCodometerChanges;
  /** Files that failed to parse, under both their names. */
  unreadable: Set<string>;
}
