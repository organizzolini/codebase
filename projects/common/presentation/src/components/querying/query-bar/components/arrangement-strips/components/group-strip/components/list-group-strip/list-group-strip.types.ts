import type {
  QueryMenuLimit,
  QueryMenuNode,
} from "../../../../../../../query-menu-tree/query-menu-tree.types";
import type {
  QueryCatalogLimits,
  QueryPickChanges,
} from "../../../../../../query-bar.types";

// 🏷️ Types

/** The levels being changed. */
export interface LevelDraft {
  /** The level a new one goes after. */
  after: number;
  /** The level picked from, when a facet's menu was. */
  here: string[] | undefined;
  levels: string[][];
}

/** What a menu of the whole tree reads. */
export interface TreeContext {
  /** The level picked from; none for the opener. */
  at?: number | undefined;
  levels: readonly (readonly string[])[];
  limits: QueryCatalogLimits | undefined;
  nodes: readonly QueryMenuNode[];
  onChanges: (changes: QueryPickChanges, at?: number) => void;
  onLoadOptions: ((attribute: string) => void) | undefined;
}

/** What a cap on a grouping rules out. */
export type TreeLimit = QueryMenuLimit | undefined;
