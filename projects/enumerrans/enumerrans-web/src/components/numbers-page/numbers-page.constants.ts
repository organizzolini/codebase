import { z } from "zod";

import type {
  QueryCatalogOption,
  QueryFilterNode,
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

const filterNodeSchema: z.ZodType<QueryFilterNode> = z.lazy(() =>
  z.union([
    z.object({ and: z.array(filterNodeSchema) }),
    z.object({ filter: z.string() }),
    z.object({ not: filterNodeSchema }),
    z.object({ or: z.array(filterNodeSchema) }),
    z.object({
      range: z.object({
        end: z.number().exactOptional(),
        field: z.string(),
        start: z.number().exactOptional(),
      }),
    }),
  ]),
);

// 🔑 Public Constants

/** The sort level that orders headings by count. */
export const COUNT_SORT = "count";

/** The sort level that orders numbers by their own value. */
export const VALUE_SORT = "value";

/** The sorts the API takes beside the catalog's fields. */
export const SORTS: readonly QueryCatalogOption[] = [
  { name: "Count", note: "Orders headings by their count.", slug: COUNT_SORT },
  { name: "Value", note: "Orders numbers by their value.", slug: VALUE_SORT },
];

/** The most decimal places a value is drawn with. */
export const DECIMAL_PLACES = 4;

/** The API's default GraphQL URL, when the build variable is unset. */
export const DEFAULT_ENUMERRANS_API_URL = "http://localhost:1607/graphql";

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

/** The link's search as a query, invalid parts defaulted. */
export const searchSchema = z.object({
  display: z.array(z.string()).catch([]),
  filtering: lenient(z.object({ root: filterNodeSchema })),
  grouping: lenient(z.object({ levels: z.array(z.string()) })),
  layout: z.string().catch(DEFAULT_LAYOUT),
  pagination: lenient(
    z.object({
      page: z.number().int().min(1),
      size: z.number().int().min(1).max(100),
    }),
  ),
  selecting: lenient(
    z.object({ fields: z.array(z.string()), tags: z.array(z.string()) }),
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
