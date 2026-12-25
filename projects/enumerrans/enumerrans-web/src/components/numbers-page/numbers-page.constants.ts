import { z } from "zod";

import { createApiReader } from "@codebase/presentation";

import type { ApiAttribute, NumbersCatalogView } from "./numbers-page.types";
import type {
  QueryAttribute,
  QueryCatalogOption,
} from "@codebase/presentation";

// 🔐 Private Constants

const environment: Record<string, unknown> = import.meta.env;

// 🔑 Public Constants

/** The sort level that orders headings by count. */
export const COUNT_SORT = "count";

/** The sort level that orders numbers by their own value. */
export const VALUE_SORT = "value";

/** The sorts the API takes beside the catalog's fields. */
export const SORTS: readonly QueryCatalogOption[] = [
  { name: "Count", note: "Orders headings by their count.", slug: COUNT_SORT },
  { name: "Number", note: "Orders numbers by their value.", slug: VALUE_SORT },
];

/** How the API orders numbers when a query names no sort. */
export const DEFAULT_SORT = {
  field: VALUE_SORT,
  order: "ASCENDING",
} as const;

/** The API's default GraphQL URL, when the build variable is unset. */
export const DEFAULT_ENUMERRANS_API_URL = "http://localhost:1607/graphql";

/** What a query that names no selection selects. */
export const DEFAULT_SELECTING = {
  attributes: ["divisor-count", "divisor-sum", "aliquot-sum"],
};

/** The API's strips, as the query bar names them. */
export const STRIPS: Readonly<
  Record<ApiAttribute["strips"][number], QueryAttribute["strips"][number]>
> = { FILTER: "filter", GROUP: "group", SELECT: "select", SORT: "sort" };

/** The Select menu's branch for what has a value. */
export const FIELDS_HEADING = "Fields";

/** A filterable branch's last option: numbers in none of its tags. */
export const OTHER_OPTION: Readonly<QueryCatalogOption> = {
  name: "Other",
  note: "Fits none of these tags.",
  slug: "other",
  solo: true,
};

/** The Group and Filter menus' heading over the bucket sets. */
export const BUCKETS_CATEGORY = "Values in ranges";

/** The Select menu's branch for what a number is or is not. */
export const TAGS_HEADING = "Tags";

/** The layout a link names none for. */
export const DEFAULT_LAYOUT = "list";

/** The layouts the results can be drawn in. */
export const LAYOUTS: readonly QueryCatalogOption[] = [
  { name: "List", slug: "list" },
  { name: "Table", slug: "table" },
];

/** The preset views, in menu order, known only to the site. */
export const VIEWS: readonly NumbersCatalogView[] = [
  {
    grouping: ["perfection"],
    name: "Perfect family",
    note: "The perfect, near-perfect and multi-perfect identities, biggest set first.",
    slug: "perfect-family",
    sorting: { levels: [{ field: COUNT_SORT, order: "DESCENDING" }] },
  },
  {
    grouping: ["aliquot-fate", "aliquot-length-by-10"],
    name: "Aliquot fates",
    note: "Where each aliquot sequence ends, then how long it takes.",
    slug: "aliquot-fates",
  },
];

/** Posts a typed document to the Enumerrans API. */
export const queryApi = createApiReader({
  url: z
    .string()
    .min(1)
    .catch(DEFAULT_ENUMERRANS_API_URL)
    .parse(environment["VITE_ENUMERRANS_API_URL"]),
});
