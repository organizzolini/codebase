import { z } from "zod";

import {
  ALTERNATIVE_SCORED_OPERATORS,
  SCORED_OPERATORS,
} from "../query-bar/query-bar.constants";

import type {
  QueryFilterCondition,
  QueryFilterRule,
  QueryFoldableStrip,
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

/** A real calendar day as `YYYY-MM-DD`, or "" if open. */
const daySchema = z.union([z.literal(""), z.iso.date()]);

/** Two numbers or two days, never one of each. */
const rangeSchema = z.union([
  z.tuple([boundSchema, boundSchema]),
  z.tuple([daySchema, daySchema]),
]);

/** One number, as a number comparison takes it. */
const comparedSchema = z.tuple([boundSchema.refine((bound) => bound !== "")]);

/** Every operator a link holds: worded comparisons are their application's. */
const OPERATORS = {
  ALL_OF: "ALL_OF",
  ANY: "ANY",
  AT_LEAST: "AT_LEAST",
  AT_MOST: "AT_MOST",
  BETWEEN: "BETWEEN",
  CONTAINS: "CONTAINS",
  GREATER_THAN: "GREATER_THAN",
  IS: "IS",
  LESS_THAN: "LESS_THAN",
  MATCHES: "MATCHES",
  MEANS: "MEANS",
  SIMILAR_TO: "SIMILAR_TO",
  STARTS_WITH: "STARTS_WITH",
} as const satisfies {
  [Operator in QueryFilterCondition["operator"]]: Operator;
};

/** What an operator's values must be, where not any texts. */
const VALUE_SCHEMAS: Partial<Record<keyof typeof OPERATORS, z.ZodType>> = {
  AT_LEAST: comparedSchema,
  AT_MOST: comparedSchema,
  BETWEEN: rangeSchema,
  GREATER_THAN: comparedSchema,
  LESS_THAN: comparedSchema,
};

/** Every strip that folds. */
const STRIPS = {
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
    either: z.string().min(1).exactOptional(),
    field: z.string(),
    negated: z.boolean().exactOptional(),
    operator: z.enum(OPERATORS),
    values: z.array(z.string()),
  })
  .refine(
    ({ operator, values }) =>
      VALUE_SCHEMAS[operator]?.safeParse(values).success !== false,
  );

// 🔑 Public Constants

/** The operators that score, so that relevance sorts. */
export const SCORING_OPERATORS: ReadonlySet<string> = new Set([
  ...SCORED_OPERATORS,
  ...ALTERNATIVE_SCORED_OPERATORS,
]);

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
