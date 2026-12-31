import type { Project } from "../projects/projects.types";
import type { Snapshot } from "@codebase/processes";
import type {
  ResolvedCodometerChanges,
  ResolvedCodometerChangeType,
} from "@codometer/input";
import type { ReportFailure } from "@codometer/interface";

// 🏷️ Types

/** What `find` reads. */
export interface FindItemsArguments {
  /** Every path either side of the branch changed. */
  changedPaths: string[];
  /** The name of the project at the root. */
  rootName: string;
  settings: ResolvedCodometerChanges;
  snapshot: Snapshot;
}

/** One tree's items, and the files that could not be read. */
export interface ItemSearch {
  failures: ReportFailure[];
  items: TreeItem[];
  /** The types that needed a file that failed. */
  unreadTypes: UnreadType[];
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
  unreadTypes: UnreadType[];
}

/** One thing a tree holds that a change report can list. */
export interface TreeItem {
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

/** A type left unread by a file that could not be read. */
export interface UnreadType {
  label: string;
  /** The file's path. */
  path: string;
}
