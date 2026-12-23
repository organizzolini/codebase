import { createContext } from "react";
import { z } from "zod";

import type { CatalogQuery } from "../../graphql/generated/operations";
import type { Results } from "./numbers-page.types";
import type {
  QueryAttribute,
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

/** A range's bound: a finite plain decimal, or "" when open. */
const boundSchema = z
  .string()
  .refine(
    (bound) =>
      bound === "" ||
      (/^-?\d+(?:\.\d+)?$/u.test(bound) && Number.isFinite(Number(bound))),
  );

const filterRuleSchema: z.ZodType<QueryFilterRule> = z
  .object({
    field: z.string(),
    negated: z.boolean().exactOptional(),
    operator: z.enum([
      "BETWEEN",
      "CONTAINS",
      "IS",
      "MATCHES",
      "MEANS",
      "SIMILAR_TO",
      "STARTS_WITH",
    ]),
    values: z.array(z.string()),
  })
  .refine(
    ({ operator, values }) =>
      operator !== "BETWEEN" ||
      z.tuple([boundSchema, boundSchema]).safeParse(values).success,
  );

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
  direction: "ASCENDING",
  slug: VALUE_SORT,
} as const;

/** The most decimal places a value is drawn with. */
export const DECIMAL_PLACES = 4;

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

/** The Select menu's branch for what a number is or is not. */
export const TAGS_HEADING = "Tags";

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
  // A rule that is no rule is dropped alone, and filtering with the last.
  filtering: lenient(
    z
      .object({ rules: z.array(lenient(filterRuleSchema)) })
      .transform(({ rules }) => {
        const kept = rules.filter((rule) => rule !== undefined);

        return kept.length === 0 ? undefined : { rules: kept };
      }),
  ),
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
      attributes: z.array(z.string()),
      metrics: z.array(z.string()).exactOptional(),
    }),
  ),
  sorting: lenient(
    z.object({
      levels: z.array(
        z.object({
          direction: z.enum(["ASCENDING", "DESCENDING"]),
          slug: z.string(),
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
