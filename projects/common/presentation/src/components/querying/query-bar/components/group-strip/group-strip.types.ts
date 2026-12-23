import type {
  QueryMenuLimit,
  QueryMenuNode,
} from "../../../query-menu-tree/query-menu-tree.types";
import type { QueryFacetOptions } from "../../../query-strip/query-strip.types";
import type { QueryCatalog, QueryPickChanges } from "../../query-bar.types";

// 🏷️ Types

/** How the levels collapse and expand, and which can. */
export interface LevelCapabilities {
  canCollapse?: ((level: number) => boolean) | undefined;
  canExpand?: ((level: number) => boolean) | undefined;
  onCollapseAll?: ((level: number) => void) | undefined;
  onExpandAll?: ((level: number) => void) | undefined;
}

/** What one level's facet reads, and what a pick calls. */
export interface LevelFacetContext {
  catalog: QueryCatalog;
  failedGroups: readonly string[];
  filters: readonly string[];
  handlers: LevelCapabilities;
  level: string;
  /** Every level, to write back with one switched. */
  levels: readonly string[];
  limit: QueryMenuLimit | undefined;
  onChanges: (changes: QueryPickChanges) => void;
  onLevels: (levels: readonly string[]) => void;
  onLoadFilters: ((group: string) => void) | undefined;
  options: QueryFacetOptions;
  /**
   * The groups the level can switch to; none when it cannot.
   */
  others: readonly QueryMenuNode[];
}

/** The grouping's levels and the filters narrowing them. */
export interface LevelPicks {
  filters: readonly string[];
  levels: readonly string[];
}
