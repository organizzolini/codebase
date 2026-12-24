import type { QueryState } from "../query-bar/query-bar.types";

// 🏷️ Types

/** What a query selects and sorts by when it names neither. */
export interface QueryChosenDefaults {
  /** What is selected when the reader chooses nothing. */
  selecting: NonNullable<QueryState["selecting"]>;
  /** The view's own sort, if any. */
  sorting?: QueryState["sorting"];
}

/** A level's page and its query. */
export interface QueryLevelPage {
  /** The page the level is on. */
  page: number;
  /** The query to read, with this level's page. */
  query: QueryState;
  /** Rows per page, from the URL. */
  size: number;
}

/** What reading a link takes from its page. */
export interface QueryLinkOptions {
  /** Sets of sorts of which one applies at a time. */
  exclusiveSorts?: readonly (readonly string[])[];
  /** The layout of a link that names none of the layouts. */
  layout: string;
  layouts: readonly string[];
}

/** How a change to the query moves through history. */
export interface QueryNavigationOptions {
  /** Replaces the history entry instead of adding one. */
  replace?: boolean;
  /** False keeps the reader where they are. */
  resetScroll?: boolean;
}

/** A slug a query names that the catalog lacks. */
export interface QueryUnknownSlug {
  /** What it should have named: a field, group or metric. */
  kind: string;
  slug: string;
}
