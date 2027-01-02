import type {
  AttributesQuery,
  NumbersQuery,
} from "../../graphql/generated/operations";
import type { QueryCatalog, QueryState } from "@codebase/presentation";

// 🏷️ Types

/** Every row, limit and metric, as the API sends them. */
export type ApiAttributes = AttributesQuery["attributes"];

/** A table's columns: each field, and one for any tags. */
export interface Columns {
  fields: readonly string[];
  tags: readonly string[];
}

/** One number as the API lists it. */
export type NumberRow = NonNullable<
  NumbersQuery["numbersByPath"][number]["numbers"]
>[number];

/** The query bar's catalog, its views knowing their facets. */
export interface NumbersCatalog extends QueryCatalog {
  /** What a query that names no selection selects. */
  defaultSelecting: NonNullable<QueryState["selecting"]>;
  /** Every slug a number's tags can be, or hold. */
  tags: readonly string[];
}
