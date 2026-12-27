import type {
  QueryMenuLimit,
  QueryMenuNode,
} from "../../../../../../../query-menu-tree/query-menu-tree.types";
import type {
  QueryFacetModel,
  QueryFacetOptions,
} from "../../../../../../../query-strip/query-strip.types";
import type {
  QueryCatalogLimits,
  QueryPickChanges,
  QueryState,
} from "../../../../../../query-bar.types";
import type {
  LevelCapabilities,
  LevelFacetContext,
  LevelPicks,
} from "../../group-strip.types";

// 🏷️ Types

/** DOCT:use-grouping */
export interface UseGroupingResult {
  toBulkChanges: (
    options: LevelPicks,
    next: readonly string[],
  ) => QueryPickChanges;
  toChangedPicks: (
    picks: LevelPicks,
    changes: Readonly<QueryPickChanges>,
  ) => LevelPicks;
  toClearedChanges: (
    options: Readonly<QueryPickChanges>,
    picked: readonly string[],
  ) => QueryPickChanges;
  toGrouping: (options: LevelPicks) => QueryState["grouping"];
  toGroupOpener: (
    picks: LevelPicks,
    branches: readonly QueryMenuNode[],
    limits?: Readonly<QueryCatalogLimits>,
  ) => {
    items: QueryMenuNode[];
    limit: QueryMenuLimit | undefined;
    picked: string[];
  };
  toLevelFacet: (context: LevelFacetContext) => QueryFacetModel;
  toLevelHandlers: (
    levels: readonly number[],
    handlers: Readonly<LevelCapabilities>,
  ) => Pick<QueryFacetOptions, "onCollapseAll" | "onExpandAll">;
  toPartialNodes: (
    groups: readonly QueryMenuNode[],
    picked: readonly string[],
  ) => QueryMenuNode[];
  toPicks: (picks: LevelPicks, ...toggled: readonly string[]) => LevelPicks;
  toPlacedNodes: (
    nodes: readonly QueryMenuNode[],
    swaps?: ReadonlyMap<string, QueryMenuNode>,
    placed?: Set<QueryMenuNode>,
  ) => QueryMenuNode[];
  toToggleOrder: (options: Readonly<QueryPickChanges>) => string[];
}
