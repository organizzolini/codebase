import type { ItemSearch } from "../items/items.types";
import type { ChangeSet } from "../snapshots/snapshots.types";
import type { DecideArguments } from "./modules/decisions/decisions.types";
import type { ResolvedCodometerChanges } from "@codometer/input";
import type { ChangedItem, ReportFailure } from "@codometer/interface";

// 🏷️ Types

/** What `classify` decided about a branch. */
export interface Classification {
  failures: ReportFailure[];
  items: ChangedItem[];
  /** Changed files no listed item accounts for, sorted. */
  uncovered: string[];
}

/** What `classify` reads: both sides, searched over the same changed paths. */
export interface ClassifyArguments {
  after: ItemSearch;
  before: ItemSearch;
  changes: ChangeSet;
  configuration: ResolvedCodometerChanges;
}

/** Rule 1's outcome: what of each side can be compared. */
export interface Readable {
  items: DecideArguments["readable"];
  /** Files that failed to parse, under both their names. */
  unreadable: Set<string>;
  unreadableFolders: DecideArguments["unreadableFolders"];
}
