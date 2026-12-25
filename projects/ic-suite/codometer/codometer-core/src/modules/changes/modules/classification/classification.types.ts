import type { ItemSearch } from "../items/items.types";
import type { FilePaths } from "../projects/projects.types";
import type { DecideArguments } from "./modules/decisions/decisions.types";
import type { Branch } from "@codebase/processes";
import type { ResolvedCodometerChanges } from "@codometer/input";
import type { ChangedItem, ReportFailure } from "@codometer/interface";

// 🏷️ Types

/** What `classify` decided about a branch. */
export interface Classification {
  failures: ReportFailure[];
  items: ChangedItem[];
  /** Changed files no listed item accounts for, sorted. */
  unlisted: string[];
  /** Labels of types a failed file may hold items of. */
  unreadTypes: string[];
}

/** What `classify` reads: both sides, searched over the same changed paths. */
export interface ClassifyArguments {
  after: ItemSearch;
  before: ItemSearch;
  branch: Branch;
  /** Whether a changed file belongs to what is being reported; all do when undefined. */
  holds?: ((file: FilePaths) => boolean) | undefined;
  settings: ResolvedCodometerChanges;
}

/** Rule 1's outcome: what of each side can be compared. */
export interface Readable {
  items: DecideArguments["readable"];
  /** Files that failed to parse, under both their names. */
  unreadable: Set<string>;
  unreadableFolders: DecideArguments["unreadableFolders"];
  /** Labels of the types whose items were set aside, or never found. */
  unreadTypes: Set<string>;
}
