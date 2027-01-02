import type { Attribute } from "../query-bar/components/attribute-menu/attribute-menu.types";
import type {
  QueryCatalogOption,
  QueryNavigationOptions,
} from "../query-bar/query-bar.types";
import type { QueryState } from "../query-link/components/query-language/query-language.types";
import type { CardWidths } from "./components/result-cards/hooks/use-card-widths/use-card-widths.types";
import type { ResultCardsLayout } from "./components/result-cards/result-cards.types";
import type { ReactNode } from "react";

// 🏷️ Types

/** One page of headings, and how many there are. */
export interface QueryFacetAnswer {
  headings: readonly QueryHeading[];
  total: number;
}

/** What an application says of a failure in place of the defaults. */
export interface QueryFailureDescription {
  /** What the reader can do about it, such as a link. */
  action?: ReactNode;
  title?: string | undefined;
}

/** One heading of a facet. */
export interface QueryHeading {
  count: number;
  /** Its `group/filter` reference, which paths are made of. */
  filter: string;
  metrics: readonly {
    slug: string;
    value?: null | number | undefined;
  }[];
  name: string;
  /** What it stands for, in words, for an application to draw. */
  note?: null | string | undefined;
  /**
   * What it stands for has these, selected: one value, two for a period with
   * `""` for an open side, none when missing.
   */
  properties?:
    | null
    | readonly { slug: string; values: readonly string[] }[]
    | undefined;
}

/** What a read is given beside what it asks. */
export interface QueryReadContext {
  /** Aborted once nothing waits for the answer. */
  signal: AbortSignal;
}

/** What a table's rows open into. */
export interface QueryResultsDetail<TRow> {
  /** What a row's caret calls it. */
  nameOf: (row: TRow) => string;
  /** What an open row shows, or undefined for one that does not open. */
  render: (row: TRow) => ReactNode;
  /** Drawn at the row's end, before the caret. */
  renderEnd?: ((row: TRow) => ReactNode) | undefined;
}

/** Whether results are drawn as cards, either way, or as table rows. */
export type QueryResultsLayout = "table" | ResultCardsLayout;

/** What one page of results remembers. */
export interface QueryResultsMemory {
  /** Drawn headings' path keys, by their facet's path key. */
  drawn: Map<string, readonly string[]>;
  /** A resized heading's path key, until it is back in view. */
  kept: Set<string>;
  /** The rows open into a detail, by their path and `rowKey` as a path key. */
  opened: Set<string>;
  /** The widened cards' columns, by the path key each card has in `opened` or `drawn`. */
  widths: CardWidths;
}

/** What every facet of the results is read and drawn with. */
export interface QueryResultsSettings<TRow> extends QueryResultsShared<TRow> {
  /** The attributes a property and its values are named by. */
  attributes: readonly Attribute[];
  /** How many columns a table has beside its carets', the end column included. */
  columnCount: number;
  /** Rows per page while the query names none, from the catalog's sizes. */
  defaultPageSize: number;
  layout: QueryResultsLayout;
  /** The metrics a metric's slug is named by. */
  metrics: readonly QueryCatalogOption[];
  /** The page sizes a heading's pager offers. */
  pageSizes?: readonly number[] | undefined;
  /** What the query asks of an API, apart from its page, by `toRequest`. */
  request: string;
}

/** What the application gives, which every facet takes unchanged. */
export interface QueryResultsShared<TRow> {
  /** The narrowest a card may be, as a CSS length; 12rem unnamed. */
  cardMinimumWidth?: string | undefined;
  /**
   * All the table's columns after the carets', the first included; one a
   * heading shows as a property is left out.
   */
  columns: readonly QueryCatalogOption[];
  /** How many facets headings nest by; 0 draws rows alone. */
  depth: number;
  /** Retitles a failure, or adds an action to it. */
  describeFailure?:
    | ((error: Error) => QueryFailureDescription | undefined)
    | undefined;
  /** What a table's rows open into; cards ignore it. */
  detail?: QueryResultsDetail<TRow> | undefined;
  /** What is listed, in the plural, as in "The items could not be read". */
  noun: string;
  /**
   * The page's handler wrapped by `useOpenPaths`'s `changeQuery`: opening and
   * paging headings call it, and only it keeps the link within bounds.
   */
  onChange: (next: QueryState, options?: QueryNavigationOptions) => void;
  /**
   * Reads one facet's headings. The answer may depend only on what the API is
   * sent of the query, its selected metrics and the path.
   */
  readFacet: (
    query: QueryState,
    path: readonly string[],
    read: QueryReadContext,
  ) => Promise<QueryFacetAnswer>;
  /**
   * Reads one page of rows. The answer may depend only on what the API is sent
   * of the query and the path.
   */
  readRows: (
    query: QueryState,
    path: readonly string[],
    read: QueryReadContext,
  ) => Promise<QueryRowsAnswer<TRow>>;
  /** One row as a whole card, given the columns left to it. */
  renderCard: (row: TRow, columns: readonly QueryCatalogOption[]) => ReactNode;
  /** A cell for each column left, the first a `th` with `scope="row"`. */
  renderCells: (
    row: TRow,
    isOpen: boolean,
    columns: readonly QueryCatalogOption[],
  ) => ReactNode;
  /**
   * Draws what leads a heading's name, only as text or pictures within its
   * button; `path` is the slugs down to it.
   */
  renderIcon?:
    | ((heading: QueryHeading, path: readonly string[]) => ReactNode)
    | undefined;
  /** Draws what an open heading says before what it holds. */
  renderLead?: ((heading: QueryHeading) => ReactNode) | undefined;
  /**
   * Draws a heading's name in place of the default, which null keeps, only as
   * text within its button; `level` 0 is the outermost.
   */
  renderName?:
    | ((heading: QueryHeading, level: number) => ReactNode)
    | undefined;
  /**
   * Draws a heading's properties in place of the default, null drawing none,
   * only as text within its button; `level` 0 is the outermost.
   */
  renderProperties?:
    | ((heading: QueryHeading, level: number) => ReactNode)
    | undefined;
  /** From `useResults`. */
  results: QueryResultsMemory;
  rowKey: (row: TRow) => string;
  /** The query shown and read, its defaults filled in. */
  value: QueryState;
}

/** One page of rows, and how many there are. */
export interface QueryRowsAnswer<TRow> {
  rows: readonly TRow[];
  total: number;
}
