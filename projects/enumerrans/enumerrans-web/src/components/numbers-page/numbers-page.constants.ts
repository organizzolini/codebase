import { z } from "zod";

import type { CatalogQuery } from "../../graphql/generated/operations";
import type {
  QueryAttribute,
  QueryCatalogOption,
} from "@codebase/presentation";

// 🔐 Private Constants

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
  Record<
    CatalogQuery["catalog"]["attributes"][number]["strips"][number],
    QueryAttribute["strips"][number]
  >
> = { FILTER: "filter", GROUP: "group", SELECT: "select", SORT: "sort" };

/** The Select menu's branch for what has a value. */
export const FIELDS_HEADING = "Fields";

/** A filterable branch's last option: numbers in none of its tags. */
export const OTHER_OPTION: Readonly<QueryCatalogOption> = {
  name: "Other",
  note: "Fits none of the tags below.",
  slug: "other",
  solo: true,
};

/** The Group and Filter menus' heading over the bucket sets. */
export const BUCKETS_CATEGORY = "Values in ranges";

/** The Select menu's branch for what a number is or is not. */
export const TAGS_HEADING = "Tags";

/** The layout a link names none for. */
export const DEFAULT_LAYOUT = "list";

/** Filters read in one request: the API's largest page. */
export const FILTER_PAGE_SIZE = 100;

/** Most pages read for a group: 10,000 filters, or it fails. */
export const MAX_FILTER_PAGES = 100;

/** The layouts the results can be drawn in. */
export const LAYOUTS: readonly QueryCatalogOption[] = [
  { name: "List", slug: "list" },
  { name: "Table", slug: "table" },
];

/** Validates a GraphQL response envelope: data and errors. */
export const responseSchema = z.object({
  data: z.unknown().optional(),
  errors: z
    .array(
      z.object({
        extensions: z.object({ code: z.string().optional() }).optional(),
        message: z.string(),
      }),
    )
    .optional(),
});

/** What the API answered with instead of data. */
export class ApiError extends Error {
  constructor(message: string, code: string | undefined) {
    super(message);
    this.code = code;
    this.name = "ApiError";
  }

  /** The code the API gave, such as `NOT_FOUND`. */
  readonly code: string | undefined;
}
