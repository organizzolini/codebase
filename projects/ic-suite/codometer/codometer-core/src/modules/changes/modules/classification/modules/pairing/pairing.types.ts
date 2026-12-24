import type { TreeItem } from "../../../items/items.types";
import type { Branch } from "../../../snapshots/snapshots.types";
import type { ResolvedCodometerChanges } from "@codometer/input";

// 🏷️ Types

/** An old folder item's claim on a new one. */
export interface FolderClaim {
  after: TreeItem;
  before: TreeItem;
  /** How many counted files moved there. */
  count: number;
  /** How deep the new folder is. */
  depth: number;
  /** The share of the old folder's counted files that moved there. */
  share: number;
}

/** One item, on at least one of the two sides. */
export type ItemPair =
  | { after: TreeItem; before: TreeItem | undefined }
  | { after: undefined; before: TreeItem };

/** What one stage of pairing may match, and how. */
export interface MatchKeys {
  /** Whether the only two with a key may pair; without it, all that share one. */
  accepts?: (before: TreeItem, after: TreeItem) => boolean;
  after: (item: TreeItem) => string | undefined;
  before: (item: TreeItem) => string | undefined;
}

/** What `pair` reads: one side's items against the other's. */
export interface PairArguments {
  after: TreeItem[];
  before: TreeItem[];
  branch: Branch;
  settings: ResolvedCodometerChanges;
}

/** What one pairing holds on to. */
export interface PairingState {
  branch: Branch;
  /** An item's own code, `undefined` when it has nothing to compare. */
  code: (side: "after" | "before", item: TreeItem) => string | undefined;
  /** A before item's path with git's renames applied. */
  translated: (item: TreeItem) => string;
  /** Whether a file counts for an item's type. */
  weighs: (item: TreeItem, filePath: string) => boolean;
}

/** The items of one type no stage has paired yet. */
export interface Unpaired {
  after: Set<TreeItem>;
  before: Set<TreeItem>;
}
