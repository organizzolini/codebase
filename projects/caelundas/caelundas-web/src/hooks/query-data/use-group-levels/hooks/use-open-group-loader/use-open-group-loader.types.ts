import type { UseGroupLevelActionsResult } from "../use-group-level-actions/use-group-level-actions.types";
import type { UseGroupLevelReadersResult } from "../use-group-level-readers/use-group-level-readers.types";
import type { UseGroupLevelStoreResult } from "../use-group-level-store/use-group-level-store.types";

// 🏷️ Types

/**
 * What the loader reads with, and what it reads for.
 */
export interface OpenGroupLoaderInput {
  fail: UseGroupLevelActionsResult["fail"];
  held: UseGroupLevelStoreResult;
  readers: UseGroupLevelReadersResult;
}
