import { z } from "zod";

import { createApiReader } from "@codebase/presentation";

import type { ApiAttributes, NumbersCatalogView } from "./numbers-page.types";
import type { QueryCatalogOption } from "@codebase/presentation";

// 🔐 Private Constants

const environment: Record<string, unknown> = import.meta.env;

// 🔑 Public Constants

/** The sort facet that orders headings by count. */
export const COUNT_SORT = "count";

/** The sort facet that orders numbers by their own value. */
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

/** The layout a link names none for. */
export const DEFAULT_LAYOUT = "list";

/** The layouts the results can be drawn in. */
export const LAYOUTS: readonly QueryCatalogOption[] = [
  { name: "List", slug: "list" },
  { name: "Grid", slug: "grid" },
  { name: "Table", slug: "table" },
];

/** The preset views, in menu order, known only to the site. */
export const VIEWS: readonly NumbersCatalogView[] = [
  {
    grouping: ["perfection-type"],
    name: "Perfect family",
    note: "The perfect, near-perfect and multi-perfect identities, biggest set first.",
    slug: "perfect-family",
    sorting: { facets: [{ field: COUNT_SORT, order: "DESCENDING" }] },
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

/** What stands for the API's answer until it is read. */
export const EMPTY_ATTRIBUTES: ApiAttributes = {
  attributes: [],
  limits: {
    filterNodes: Number.POSITIVE_INFINITY,
    groupingFacets: Number.POSITIVE_INFINITY,
    selectingAttributes: Number.POSITIVE_INFINITY,
    sortingFacets: Number.POSITIVE_INFINITY,
  },
  metrics: [],
};
