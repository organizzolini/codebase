import { z } from "zod";

import {
  countSetKeys,
  findBetweenProblem,
  findNumberProblem,
  findTextProblem,
  isWithinFilterTreeLimits,
  readRoot,
} from "./query-inputs.utilities";

import type {
  FilterNodeValue,
  QueryInputValue,
  QueryLimits,
} from "./query-inputs.types";

// 🔐 Private Constants

/** A slug: lowercase words joined by single hyphens. */
const KEBAB_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** A filter slug: group and filter slugs split by one slash. */
const FILTER_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*\/[a-z0-9]+(?:-[a-z0-9]+)*$/;

// 🔑 Public Constants

/** How a filter condition compares its field with its values. */
export const CONDITION_OPERATORS = {
  ALL_OF: "all-of",
  ANY: "any",
  AT_LEAST: "at-least",
  AT_MOST: "at-most",
  BETWEEN: "between",
  CONTAINS: "contains",
  GREATER_THAN: "greater-than",
  IS: "is",
  LESS_THAN: "less-than",
  MATCHES: "matches",
  MEANS: "means",
  SIMILAR_TO: "similar-to",
  STARTS_WITH: "starts-with",
} as const;

/** The most characters one value of a filter condition holds. */
export const CONDITION_MAXIMUM_LENGTH = 256;

/** The most levels a filter tree nests, a leaf counting one. */
export const FILTER_MAXIMUM_DEPTH = 8;

/** The most nodes a filter tree holds, condition values counted. */
export const FILTER_MAXIMUM_NODES = 64;

/** The most filters a grouping keeps as headings. */
export const GROUPING_MAXIMUM_FILTERS = 64;

/** The most levels a grouping holds. */
export const GROUPING_MAXIMUM_LEVELS = 8;

/** The most levels a sorting holds. */
export const SORTING_MAXIMUM_LEVELS = 8;

/** The most attributes a selection holds. */
export const SELECTING_MAXIMUM_ATTRIBUTES = 128;

/** The most metrics one level query asks for. */
export const METRICS_MAXIMUM_LENGTH = 8;

/** The most filter slugs an opened path holds. */
export const PATH_MAXIMUM_LENGTH = 8;

/** The most rows a page may hold. */
export const PAGE_MAXIMUM_SIZE = 100;

/** The operators comparing with one number. */
const NUMBER_OPERATORS: ReadonlySet<string> = new Set([
  CONDITION_OPERATORS.AT_LEAST,
  CONDITION_OPERATORS.AT_MOST,
  CONDITION_OPERATORS.GREATER_THAN,
  CONDITION_OPERATORS.LESS_THAN,
]);

const kebabSlugSchema = z.string().regex(KEBAB_SLUG);

const filterSlugSchema = z.string().regex(FILTER_SLUG);

const conditionSchema = z
  .object({
    field: kebabSlugSchema,
    operator: z.enum(CONDITION_OPERATORS),
    values: z.array(z.string().max(CONDITION_MAXIMUM_LENGTH)),
  })
  .superRefine(({ operator, values }, context) => {
    let message: string | undefined;

    if (operator === CONDITION_OPERATORS.BETWEEN) {
      message = findBetweenProblem(values);
    } else if (NUMBER_OPERATORS.has(operator)) {
      message = findNumberProblem(values);
    } else {
      message = findTextProblem(values, {
        isOptional: operator === CONDITION_OPERATORS.ANY,
      });
    }

    if (message !== undefined) {
      context.addIssue({ code: "custom", message });
    }
  });

const filterNodeSchema: z.ZodType<FilterNodeValue> = z.lazy(() =>
  z
    .object({
      and: z.array(filterNodeSchema).min(1).nullish(),
      condition: conditionSchema.nullish(),
      not: filterNodeSchema.nullish(),
      or: z.array(filterNodeSchema).min(1).nullish(),
    })
    .refine((node) => countSetKeys(node) === 1, {
      error: "A filter node sets exactly one of and, or, not or condition.",
    }),
);

/**
 * The filter tree, bounded before Zod recurses into it.
 */
const filteringSchema = z
  .unknown()
  .superRefine((filtering, context) => {
    if (
      !isWithinFilterTreeLimits(readRoot(filtering), {
        depth: FILTER_MAXIMUM_DEPTH,
        nodes: FILTER_MAXIMUM_NODES,
        rangeOperator: CONDITION_OPERATORS.BETWEEN,
      })
    ) {
      context.addIssue({
        code: "custom",
        message: `A filter tree is at most ${FILTER_MAXIMUM_DEPTH} deep and ${FILTER_MAXIMUM_NODES} nodes and condition values.`,
      });
    }
  })
  .pipe(z.object({ root: filterNodeSchema }));

/** The metric slugs a level query asks for. */
export const metricsSchema = z
  .array(kebabSlugSchema)
  .max(METRICS_MAXIMUM_LENGTH);

const viewingSchema = z.object({ view: kebabSlugSchema });

/**
 * The standard query an API answers, within its limits; a path fits its grouping.
 * Build it once, not per request.
 */
export const queryInputSchema = ({
  groupingFilters = GROUPING_MAXIMUM_FILTERS,
  groupingLevels = GROUPING_MAXIMUM_LEVELS,
  pageSize = PAGE_MAXIMUM_SIZE,
  pathLength = Math.max(PATH_MAXIMUM_LENGTH, groupingLevels),
  selectingAttributes = SELECTING_MAXIMUM_ATTRIBUTES,
  sortingLevels = SORTING_MAXIMUM_LEVELS,
}: Partial<QueryLimits> = {}): z.ZodType<QueryInputValue> => {
  const grouping = z
    .object({
      filters: z.array(filterSlugSchema).max(groupingFilters).nullish(),
      levels: z.array(kebabSlugSchema).max(groupingLevels),
    })
    .refine(
      ({ filters, levels }) =>
        (filters ?? []).every((filter) =>
          levels.includes(filter.slice(0, filter.indexOf("/"))),
        ),
      { error: "A grouping's filters must belong to its levels." },
    );
  const sorting = z.object({
    levels: z
      .array(
        z.object({
          field: kebabSlugSchema,
          order: z.enum(["ascending", "descending"]),
        }),
      )
      .max(sortingLevels),
  });

  return z
    .object({
      filtering: filteringSchema.nullish(),
      grouping: grouping.nullish(),
      pagination: z.object({
        page: z.number().int().min(1),
        size: z.number().int().min(1).max(pageSize),
      }),
      path: z.array(filterSlugSchema).max(pathLength).nullish(),
      selecting: z
        .object({
          attributes: z.array(kebabSlugSchema).max(selectingAttributes),
        })
        .nullish(),
      sorting: sorting.nullish(),
      viewing: viewingSchema.nullish(),
    })
    .superRefine((query, context) => {
      if ((query.path?.length ?? 0) > (query.grouping?.levels.length ?? 0)) {
        context.addIssue({
          code: "custom",
          message: "A path cannot be deeper than the grouping levels.",
        });
      }
    });
};
