import type {
  CatalogQuery,
  LevelQuery,
  NumbersQuery,
} from "../../graphql/generated/operations";
import type {
  QueryCatalog,
  QueryCatalogOption,
  QueryState,
} from "@codebase/presentation";

// 🏷️ Types

/** The catalog as the API sends it. */
export type ApiCatalog = CatalogQuery["catalog"];

/** A table's columns: each field, and one for any tags. */
export interface Columns {
  fields: readonly string[];
  tags: readonly string[];
}

/** How a change to the query moves through history. */
export interface NavigationOptions {
  /** Replaces the history entry instead of adding one. */
  replace?: boolean;
  /** False keeps the reader where they are. */
  resetScroll?: boolean;
}

/** The query bar's catalog, its views knowing their levels. */
export interface NumbersCatalog extends QueryCatalog {
  views: readonly NumbersCatalogView[];
}

/** A view the query bar offers, with the levels it nests by. */
export interface NumbersCatalogView extends QueryCatalogOption {
  grouping: readonly string[];
  /** What the view selects, when it selects anything of its own. */
  selecting?: null | QueryState["selecting"];
  /** The view's own sort, when it has one. */
  sorting?: QueryState["sorting"];
}

/** What a query takes from the catalog when it names nothing. */
export interface QueryDefaults {
  /** How many levels headings nest by. */
  depth: number;
  /** What is selected when the reader chooses nothing. */
  selecting: NonNullable<QueryState["selecting"]>;
  /** The view's own sort, if any. */
  sorting?: QueryState["sorting"];
}

/** One read of the API, and its answer once settled. */
export interface Read<TResult> {
  data?: TResult;
  promise: Promise<TResult>;
}

/** Reads of one document, by their variables. */
export type ReadCache<TResult> = Map<string, Read<TResult>>;

/** What one page of results remembers. */
export interface Results {
  /** Drawn headings' path keys, by their level's path key. */
  drawn: Map<string, readonly string[]>;
  /** A resized heading's path key, until it is back in view. */
  kept: Set<string>;
  levels: ReadCache<LevelQuery>;
  numbers: ReadCache<NumbersQuery>;
}
