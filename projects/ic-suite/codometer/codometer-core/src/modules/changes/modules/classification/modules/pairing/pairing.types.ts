import type { ChangeItem } from "../../../items/items.types";
import type { ChangeSet } from "../../../snapshots/snapshots.types";

// 🏷️ Types

/** One item on the sides that have it, at least one of them. */
export type ItemPair =
  | { after: ChangeItem; before: ChangeItem | undefined }
  | { after: undefined; before: ChangeItem };

/** What one stage of pairing may match, and how. */
export interface MatchKeys {
  /** Whether the only two with a key may pair; without it, all that share one. */
  accepts?: (before: ChangeItem, after: ChangeItem) => boolean;
  after: (item: ChangeItem) => string | undefined;
  before: (item: ChangeItem) => string | undefined;
}

/** What `pair` reads: one side's items against the other's. */
export interface PairArguments {
  after: ChangeItem[];
  before: ChangeItem[];
  changes: ChangeSet;
}

/** What one pairing holds on to. */
export interface PairingState {
  changes: ChangeSet;
  /** An item's own code, `undefined` when it has nothing to compare. */
  code: (side: "after" | "before", item: ChangeItem) => string | undefined;
  /** A before item's path with git's renames applied. */
  translated: (item: ChangeItem) => string;
}

/** The items of one type no stage has paired yet. */
export interface Unpaired {
  after: Set<ChangeItem>;
  before: Set<ChangeItem>;
}
