// 🏷️ Types

import type { CompareArguments } from "../../snapshots.types";

/** What `list` found. */
export interface Deletions {
  /** The ref compared with, the default resolved. */
  base: string;
  /** Paths relative to the working folder, limited to it. */
  deleted: string[];
}

/** What `list` reads. */
export type ListDeletionsArguments = Omit<CompareArguments, "prefix">;
