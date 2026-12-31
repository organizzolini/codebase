// 🏷️ Types

import type { CompareArguments } from "../../snapshots.types";

/** What `list` found. */
export interface FileChanges {
  /** Paths as `deleted` gives them, a renamed file by its new one, untracked ones included. */
  added: string[];
  /** The ref compared with, the default resolved. */
  base: string;
  /** Paths relative to the working folder, limited to it. */
  deleted: string[];
  /** Paths as `deleted` gives them, of files on both sides. */
  modified: string[];
}

/** What `list` reads. */
export type ListFileChangesArguments = Omit<CompareArguments, "prefix">;
