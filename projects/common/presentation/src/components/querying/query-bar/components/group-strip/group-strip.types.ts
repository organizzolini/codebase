import type { QueryMenuLimit } from "../../../query-menu-tree/query-menu-tree.types";
import type { QueryFacetOptions } from "../../../query-strip/query-strip.types";
import type { QueryCatalog, QueryPickChanges } from "../../query-bar.types";

// 🏷️ Types

/** What one level's facet reads, and what a pick calls. */
export interface LevelFacetContext {
  catalog: QueryCatalog;
  failedAttributes: readonly string[];
  filters: readonly string[];
  level: string;
  limit: QueryMenuLimit | undefined;
  onChanges: (changes: QueryPickChanges) => void;
  onLoadOptions: ((attribute: string) => void) | undefined;
  options: QueryFacetOptions;
}

/** The grouping's levels and the filters narrowing them. */
export interface LevelPicks {
  filters: readonly string[];
  levels: readonly string[];
}
