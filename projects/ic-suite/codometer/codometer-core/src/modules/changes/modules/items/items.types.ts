import type { Snapshot } from "../snapshots/snapshots.types";
import type { Project } from "./modules/projects/projects.types";
import type {
  ResolvedCodometerChanges,
  ResolvedCodometerChangeType,
} from "@codometer/input";
import type { ReportFailure } from "@codometer/interface";

// 🏷️ Types

/** One thing a tree holds that a change report can list. */
export interface ChangeItem {
  /** The source whose edits count as editing the item. */
  extent: { kind: ResolvedCodometerChangeType["extent"]; path: string };
  name: string;
  /** The file that declares it; the folder, for a `folders` type. */
  path: string;
  project: string;
  /** Set for a `declaration` extent. */
  span: undefined | { end: number; start: number };
  /** The type's label. */
  type: string;
}

/** What `find` reads. */
export interface FindItemsArguments {
  /** Every path either side of the branch changed. */
  changedPaths: string[];
  configuration: ResolvedCodometerChanges;
  snapshot: Snapshot;
}

/** The items of one tree, and the files that could not be read. */
export interface ItemSearch {
  failures: ReportFailure[];
  items: ChangeItem[];
}

/** What one search of a tree holds on to. */
export interface ItemSearchState extends FindItemsArguments {
  changed: Set<string>;
  /** The names of the changed files in each folder. */
  changedNames: Map<string, string[]>;
  failures: ReportFailure[];
  projects: Project[];
  /** Every folder holding a changed file, at any depth. */
  touched: Set<string>;
}
