import { createContext } from "react";
import { z } from "zod";

import type { Results } from "./numbers-page.types";
import type {
  QueryCatalogOption,
  QueryFilterRule,
} from "@codebase/presentation";

// 🔐 Private Constants

/** Drops an invalid part of the search instead of failing it. */
const lenient = <TSchema extends z.ZodType>(
  schema: TSchema,
): z.ZodOptional<
  z.ZodPipe<z.ZodUnknown, z.ZodTransform<undefined | z.output<TSchema>>>
> =>
  z
    .unknown()
    .transform((value) => schema.safeParse(value).data)
    .optional();

const filterRuleSchema: z.ZodType<QueryFilterRule> = z.union([
  z.object({
    filters: z.array(z.string()),
    group: z.string(),
    operator: z.enum(["any", "none"]),
  }),
  z.object({
    end: z.number().exactOptional(),
    field: z.string(),
    outside: z.boolean().exactOptional(),
    start: z.number().exactOptional(),
  }),
]);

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

/** The most decimal places a value is drawn with. */
export const DECIMAL_PLACES = 4;

/** The API's default GraphQL URL, when the build variable is unset. */
export const DEFAULT_ENUMERRANS_API_URL = "http://localhost:1607/graphql";

/** Starts a pick's value in the select strip, telling the lists apart. */
export const SELECT_PREFIXES = {
  fields: "field:",
  metrics: "metric:",
  tags: "tag:",
} as const;

/** What a query that names no selection selects. */
export const DEFAULT_SELECTING = {
  fields: ["divisor-count", "divisor-sum", "aliquot-sum"],
  tags: [],
};

/** The layout a link names none for. */
export const DEFAULT_LAYOUT = "list";

/** Filters read in one request: the API's largest page. */
export const FILTER_PAGE_SIZE = 100;

/** Most pages read for a group: 10,000 filters, or it fails. */
export const MAX_FILTER_PAGES = 100;

/** Joins a heading's filters into its key in `open`. */
export const PATH_SEPARATOR = ">";

/** The layouts the results can be drawn in. */
export const LAYOUTS: readonly QueryCatalogOption[] = [
  { name: "List", slug: "list" },
  { name: "Table", slug: "table" },
];

/** What one page of results remembers; absent, nothing is. */
export const ResultsContext = createContext<Results | undefined>(undefined);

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

/** The link's search as a query, invalid parts defaulted. */
export const searchSchema = z.object({
  display: z.array(z.string()).catch([]),
  filtering: lenient(z.object({ rules: z.array(filterRuleSchema) })),
  folded: lenient(
    z.array(z.enum(["display", "filter", "group", "select", "sort"])),
  ),
  grouping: lenient(
    z.object({
      filters: z.array(z.string()).exactOptional(),
      levels: z.array(z.string()),
    }),
  ),
  layout: z.string().catch(DEFAULT_LAYOUT),
  open: lenient(z.record(z.string(), z.number().int().min(1))),
  pagination: lenient(
    z.object({
      page: z.number().int().min(1),
      size: z.number().int().min(1).max(100),
    }),
  ),
  selecting: lenient(
    z.object({
      fields: z.array(z.string()),
      metrics: z.array(z.string()).exactOptional(),
      tags: z.array(z.string()),
    }),
  ),
  sorting: lenient(
    z.object({
      levels: z.array(
        z.object({
          field: z.string(),
          order: z.enum(["ASCENDING", "DESCENDING"]),
        }),
      ),
    }),
  ),
  viewing: lenient(z.object({ view: z.string() })),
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
