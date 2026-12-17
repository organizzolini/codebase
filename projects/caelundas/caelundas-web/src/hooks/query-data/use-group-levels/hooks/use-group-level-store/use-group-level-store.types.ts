import type { GroupLevelsStore } from "../../../../../components/querying/query-bar/components/query-data/components/data-group-tree/calendar-group-tree.types";
import type {
  GroupLevelsLatest,
  KeptStore,
} from "../../use-group-levels.types";
import type {
  Dispatch,
  RefObject as ReferenceObject,
  SetStateAction,
} from "react";

// 🏷️ Types

/**
 * What the group levels hold, and the ref following the latest render.
 */
export interface UseGroupLevelStoreResult {
  /** Names the tree drawn: what a read is keyed by. */
  key: string;
  /** The latest render's tree, open ids, store and open writer. */
  latest: ReferenceObject<GroupLevelsLatest>;
  /** The open ids as one string, for an effect to depend on. */
  openKey: string;
  /** Replaces what the levels keep. */
  setKept: Dispatch<SetStateAction<KeptStore>>;
  /** What the current tree has kept. */
  store: GroupLevelsStore;
}
