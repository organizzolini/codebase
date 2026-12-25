import type {
  AttributesQuery,
  NumbersQuery,
} from "../../graphql/generated/operations";
import type {
  QueryCatalog,
  QueryCatalogOption,
  QueryState,
} from "@codebase/presentation";

// 🏷️ Types

/** One attribute as the API sends it. */
export type ApiAttribute = ApiAttributes["attributes"][number];

/** Every attribute, limit and metric, as the API sends them. */
export type ApiAttributes = AttributesQuery["attributes"];

/** A table's columns: each field, and one for any tags. */
export interface Columns {
  fields: readonly string[];
  tags: readonly string[];
}

/** One number as the API lists it. */
export type NumberRow = NonNullable<NumbersQuery["numbers"]["numbers"]>[number];

/** The query bar's catalog, its views knowing their levels. */
export interface NumbersCatalog extends QueryCatalog {
  /** Every attribute the API filters by, listed in the Filter menu or not. */
  filterable: readonly string[];
  /** Every tag's slug, which is what a number's tags are. */
  tags: readonly string[];
  views: readonly NumbersCatalogView[];
}

/** A view the query bar offers, and what it sets. */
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
