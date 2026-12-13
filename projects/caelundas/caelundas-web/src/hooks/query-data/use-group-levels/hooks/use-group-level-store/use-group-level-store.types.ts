import type {
  GroupLevelsLatest,
  GroupLevelsStore,
} from "../../use-group-levels.types";
import type {
  Dispatch,
  RefObject as ReferenceObject,
  SetStateAction,
} from "react";

// 🏷️ Types

/**
 * What the group levels hold, and the ref that follows the latest render.
 */
export interface UseGroupLevelStoreResult {
  /** The query as one string: what a read is keyed by. */
  key: string;
  /** The latest render's query, open ids, store and open writer. */
  latest: ReferenceObject<GroupLevelsLatest>;
  /** The open ids as one string, for an effect to depend on. */
  openKey: string;
  /** Replaces what the levels keep. */
  setKept: Dispatch<SetStateAction<GroupLevelsStore>>;
  /** What the current query has kept. */
  store: GroupLevelsStore;
}
