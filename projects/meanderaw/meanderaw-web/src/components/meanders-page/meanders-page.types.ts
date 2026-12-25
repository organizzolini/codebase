import type {
  AttributesQuery,
  MeanderRowsQuery,
} from "../../graphql/generated/operations";
import type { QueryCatalog, QueryState } from "@codebase/presentation";

// 🏷️ Types

/** Every attribute and limit, as the API sends them. */
export type ApiAttributes = AttributesQuery["attributes"];

/** One meander as the API lists it. */
export type MeanderRow = NonNullable<
  MeanderRowsQuery["meanders"]["meanders"]
>[number];

/** The query bar's catalog, and what a query that names nothing takes. */
export interface MeandersCatalog extends QueryCatalog {
  defaults: MeandersDefaults;
}

/** What a query is drawn and read with where the link names nothing. */
export interface MeandersDefaults {
  grouping: NonNullable<QueryState["grouping"]>;
  selecting: NonNullable<QueryState["selecting"]>;
  sorting: NonNullable<QueryState["sorting"]>;
}
