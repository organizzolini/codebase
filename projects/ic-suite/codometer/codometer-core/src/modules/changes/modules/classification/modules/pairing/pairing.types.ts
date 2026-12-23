import type { ChangeItem } from "../../../items/items.types";
import type { ChangedFile, Snapshot } from "../../../snapshots/snapshots.types";

// 🏷️ Types

/** One item on the sides that have it, at least one of them. */
export type ItemPair =
  | { after: ChangeItem; before: ChangeItem | undefined }
  | { after: undefined; before: ChangeItem };

/** What `pair` reads: one side's items against the other's. */
export interface PairArguments {
  after: ChangeItem[];
  /** The after side's tree, to tell a renamed folder from one still there. */
  afterSnapshot: Snapshot;
  before: ChangeItem[];
  files: ChangedFile[];
}
