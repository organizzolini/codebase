import { z } from "zod";

import { NUMBER_OPERATORS } from "../query-bar/query-bar.constants";
import { isNumberOperator } from "../query-bar/query-bar.utilities";

import type {
  QueryFilterRule,
  QueryFoldableStrip,
  QueryOperator,
} from "../query-bar/query-bar.types";
import type { QuerySortOrder } from "../query-strip/query-strip.types";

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

/** A finite decimal, as `String(number)` writes it, or "" if open. */
const boundSchema = z
  .string()
  .refine(
    (bound) =>
      bound === "" ||
      (/^-?\d+(?:\.\d+)?(?:e[+-]\d+)?$/u.test(bound) &&
        Number.isFinite(Number(bound))),
  );

/** Every operator, so that the type and the schema cannot drift. */
const OPERATORS = {
  BETWEEN: "BETWEEN",
  CONTAINS: "CONTAINS",
  EQ: "EQ",
  GT: "GT",
  GTE: "GTE",
  IS: "IS",
  LT: "LT",
  LTE: "LTE",
  MATCHES: "MATCHES",
  MEANS: "MEANS",
  NEQ: "NEQ",
  NOT_BETWEEN: "NOT_BETWEEN",
  SIMILAR_TO: "SIMILAR_TO",
  STARTS_WITH: "STARTS_WITH",
} as const satisfies { [Operator in QueryOperator]: Operator };

/** Every strip that folds. */
const STRIPS = {
  display: "display",
  filter: "filter",
  group: "group",
  select: "select",
  sort: "sort",
} as const satisfies { [Strip in QueryFoldableStrip]: Strip };

/** Every sort order. */
const ORDERS = {
  ASCENDING: "ASCENDING",
  DESCENDING: "DESCENDING",
} as const satisfies { [Order in QuerySortOrder]: Order };

const filterRuleSchema: z.ZodType<QueryFilterRule> = z
  .object({
    field: z.string(),
    negated: z.boolean().exactOptional(),
    operator: z.enum(OPERATORS),
    values: z.array(z.string()),
  })
  // Numbers come all or none; only a range leaves a side open.
  .refine(
    ({ operator, values }) =>
      !isNumberOperator(operator) ||
      values.length === 0 ||
      (values.length === NUMBER_OPERATORS[operator].count &&
        values.every(
          (value) =>
            boundSchema.safeParse(value).success &&
            (operator === "BETWEEN" || value !== ""),
        )),
  );

// 🔑 Public Constants

/** The most of the link `open` takes: proxies stop near 8 KB. */
export const OPEN_MAXIMUM_LENGTH = 6000;

/** The page every heading is counted at, so paging never overflows. */
export const OPEN_COUNTED_PAGE = 999_999;

/** Joins a heading's filters into its key in `open`. */
export const PATH_SEPARATOR = ">";

/** The link's search as a query, invalid parts dropped. */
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
  folded: lenient(z.array(z.enum(STRIPS))),
  grouping: lenient(
    z.object({
      filters: z.array(z.string()).exactOptional(),
      levels: z.array(z.string()),
    }),
  ),
  layout: z.string().catch(""),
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
          field: z.string(),
          order: z.enum(ORDERS),
        }),
      ),
    }),
  ),
  viewing: lenient(z.object({ view: z.string() })),
});
