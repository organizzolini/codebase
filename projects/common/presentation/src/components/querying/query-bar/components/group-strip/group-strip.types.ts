import type {
  QueryMenuLimit,
  QueryMenuNode,
} from "../../../query-menu-tree/query-menu-tree.types";
import type {
  QueryFacetOptions,
  QueryMenuModel,
} from "../../../query-strip/query-strip.types";
import type {
  QueryCatalogGroup,
  QueryCatalogLimits,
  QueryPickChanges,
  QueryPickLook,
} from "../../query-bar.types";

// 🏷️ Types

/** How the levels collapse and expand, and which can. */
export interface LevelCapabilities {
  canCollapse?: ((level: number) => boolean) | undefined;
  canExpand?: ((level: number) => boolean) | undefined;
  onCollapseAll?: ((level: number) => void) | undefined;
  onExpandAll?: ((level: number) => void) | undefined;
}

/** The levels being changed. */
export interface LevelDraft {
  /** The level a new one goes after. */
  after: number;
  /** The level picked from, when a facet's menu was. */
  here: string[] | undefined;
  levels: string[][];
}

/** What one level's facet reads, and what its menu is made of. */
export interface LevelFacetContext {
  failedGroups: readonly string[];
  handlers: LevelCapabilities;
  /** The levels the facet stands for, which collapse and expand. */
  indexes: readonly number[];
  level: readonly string[];
  limit: QueryMenuLimit | undefined;
  look: QueryPickLook;
  onChanges: TreeContext["onChanges"];
  onLoadFilters: ((group: string) => void) | undefined;
  options: QueryFacetOptions;
  rules: LevelRules;
  /** The whole tree's menu over the level, when levels span it. */
  treeMenu: QueryMenuModel | undefined;
}

/** What a change's slugs mean, and which level it came from. */
export interface LevelRules {
  /** The level whose facet was picked from; none for the opener. */
  at?: number | undefined;
  /** The group a slug is, or is a filter of. */
  findGroup: (slug: string) => QueryCatalogGroup | undefined;
  /** Levels span the tree: one emptied goes, never widens. */
  wholeTree: boolean;
}

/** What the whole tree's menu reads. */
export interface TreeContext {
  levels: readonly (readonly string[])[];
  limits: QueryCatalogLimits | undefined;
  nodes: readonly QueryMenuNode[];
  onChanges: (changes: QueryPickChanges, at?: number) => void;
  onLoadFilters: ((group: string) => void) | undefined;
  rules: LevelRules;
}
