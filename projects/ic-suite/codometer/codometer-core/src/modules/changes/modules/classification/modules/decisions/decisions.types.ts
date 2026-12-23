import type { ChangeItem } from "../../../items/items.types";
import type {
  ChangedFile,
  ChangeSet,
} from "../../../snapshots/snapshots.types";
import type { ItemPair } from "../pairing/pairing.types";
import type { ResolvedCodometerChanges } from "@codometer/input";
import type { CodometerChangeKind } from "@codometer/interface";

// 🏷️ Types

/** What `decide` reads. */
export interface DecideArguments {
  /** Each side's items, unreadable ones included: their declarations are cut. */
  all: { after: ChangeItem[]; before: ChangeItem[] };
  changes: ChangeSet;
  configuration: ResolvedCodometerChanges;
  pairs: ItemPair[];
  /** Each side's items that can be read, which alone own files. */
  readable: { after: ChangeItem[]; before: ChangeItem[] };
  /** Folders of unreadable items, which no outer folder item owns into. */
  unreadableFolders: string[];
}

/** A pair, what happened to it, and the changed files it owns. */
export interface Decision {
  change: CodometerChangeKind;
  /** Lines that differ: in a declaration's code, else in the files it owns. */
  edits: number;
  owned: ChangedFile[];
  pair: ItemPair;
}

/** The changed files each item owns. */
export type Ownership = Map<ChangeItem, ChangedFile[]>;
