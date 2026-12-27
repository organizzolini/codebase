import type { QueryMenuModel } from "../../../../../../../../../query-strip/query-strip.types";
import type {
  QueryCatalog,
  QueryCatalogLimits,
  QueryPickChanges,
  QueryPickLook,
} from "../../../../../../../../query-bar.types";
import type { TreeContext, TreeLimit } from "../../list-group-strip.types";

// 🏷️ Types

/** DOCT:use-level-lists */
export interface UseLevelListsResult {
  toAddedLevels: (
    levels: readonly (readonly string[])[],
    added: readonly string[],
    at?: number,
  ) => string[][];
  toBulkLevelChanges: (
    ticked: readonly string[],
    next: readonly string[],
  ) => QueryPickChanges;
  toLevelLimit: (
    levels: readonly (readonly string[])[],
    at: number | undefined,
    options2?: Readonly<QueryCatalogLimits>,
  ) => TreeLimit;
  toLevelLook: (
    options: QueryCatalog,
    level: readonly string[],
  ) => QueryPickLook;
  toRemovedLevels: (
    levels: readonly (readonly string[])[],
    removed: readonly string[],
    at?: number,
  ) => string[][];
  toTreeMenu: (context: Readonly<TreeContext>) => QueryMenuModel;
}
