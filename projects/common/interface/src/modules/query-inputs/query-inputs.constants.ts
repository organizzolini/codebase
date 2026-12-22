import { z } from "zod";

import {
  countSetKeys,
  findBetweenProblem,
  isSet,
  isWithinFilterTreeLimits,
  readRoot,
} from "./query-inputs.utilities";

import type { FilterNodeValue } from "./query-inputs.types";

// 🔐 Private Constants

/** A slug: lowercase words joined by single hyphens. */
const KEBAB_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** A filter slug: group and filter slugs split by one slash. */
const FILTER_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*\/[a-z0-9]+(?:-[a-z0-9]+)*$/;

// 🔑 Public Constants

/** How a filter condition compares its field with its values. */
export const CONDITION_OPERATORS = {
  BETWEEN: "between",
  CONTAINS: "contains",
  IS: "is",
  MATCHES: "matches",
  MEANS: "means",
  SIMILAR_TO: "similar-to",
  STARTS_WITH: "starts-with",
} as const;

/** The most values one filter condition holds. */
export const CONDITION_MAXIMUM_VALUES = 64;

/** The most characters one value of a filter condition holds. */
export const CONDITION_MAXIMUM_LENGTH = 256;

/** The most levels a filter tree nests, a leaf counting one. */
export const FILTER_MAXIMUM_DEPTH = 8;

/** The most nodes a filter tree holds in all. */
export const FILTER_MAXIMUM_NODES = 64;

/** The most filters a grouping keeps as headings. */
export const GROUPING_MAXIMUM_FILTERS = 64;

/** The most levels a grouping holds. */
export const GROUPING_MAXIMUM_LEVELS = 8;

/** The most levels a sorting holds. */
export const SORTING_MAXIMUM_LEVELS = 8;

/** The most fields a selection holds. */
export const SELECTING_MAXIMUM_FIELDS = 64;

/** The most tags a selection holds. */
export const SELECTING_MAXIMUM_TAGS = 64;

/** The most attributes a selection holds. */
export const SELECTING_MAXIMUM_ATTRIBUTES = 128;

/** The most metrics one level query asks for. */
export const METRICS_MAXIMUM_LENGTH = 8;

/** The most filter slugs an opened path holds. */
export const PATH_MAXIMUM_LENGTH = 8;

/** The most rows a page may hold. */
export const PAGE_MAXIMUM_SIZE = 100;

const kebabSlugSchema = z.string().regex(KEBAB_SLUG);

const filterSlugSchema = z.string().regex(FILTER_SLUG);

const rangeSchema = z
  .object({
    end: z.number().nullish(),
    field: kebabSlugSchema,
    start: z.number().nullish(),
  })
  .superRefine((range, context) => {
    if (!isSet(range.start) && !isSet(range.end)) {
      context.addIssue({
        code: "custom",
        message: "A range needs a start, an end, or both.",
      });
    }
    if (isSet(range.start) && isSet(range.end) && range.start > range.end) {
      context.addIssue({
        code: "custom",
        message: "A range's start must not be after its end.",
      });
    }
  });

const conditionSchema = z
  .object({
    field: kebabSlugSchema,
    operator: z.enum(CONDITION_OPERATORS),
    values: z
      .array(z.string().max(CONDITION_MAXIMUM_LENGTH))
      .min(1)
      .max(CONDITION_MAXIMUM_VALUES),
  })
  .superRefine(({ operator, values }, context) => {
    if (operator === CONDITION_OPERATORS.BETWEEN) {
      const message = findBetweenProblem(values);
      if (message !== undefined) {
        context.addIssue({ code: "custom", message });
      }
    } else if (operator === CONDITION_OPERATORS.IS) {
      if (!values.every((value) => KEBAB_SLUG.test(value))) {
        context.addIssue({
          code: "custom",
          message: "IS takes option slugs.",
        });
      }
    } else if (values.some((value) => value.trim() === "")) {
      context.addIssue({
        code: "custom",
        message: "A text condition's values must not be blank.",
      });
    }
  });

const filterNodeSchema: z.ZodType<FilterNodeValue> = z.lazy(() =>
  z
    .object({
      and: z.array(filterNodeSchema).min(1).nullish(),
      condition: conditionSchema.nullish(),
      filter: filterSlugSchema.nullish(),
      not: filterNodeSchema.nullish(),
      or: z.array(filterNodeSchema).min(1).nullish(),
      range: rangeSchema.nullish(),
    })
    .refine((node) => countSetKeys(node) === 1, {
      error:
        "A filter node sets exactly one of and, or, not, condition, filter or range.",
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
      })
    ) {
      context.addIssue({
        code: "custom",
        message: `A filter tree is at most ${FILTER_MAXIMUM_DEPTH} deep and ${FILTER_MAXIMUM_NODES} nodes.`,
      });
    }
  })
  .pipe(z.object({ root: filterNodeSchema }));

const groupingSchema = z
  .object({
    filters: z.array(filterSlugSchema).max(GROUPING_MAXIMUM_FILTERS).nullish(),
    levels: z.array(kebabSlugSchema).max(GROUPING_MAXIMUM_LEVELS),
  })
  .refine(
    ({ filters, levels }) =>
      (filters ?? []).every((filter) =>
        levels.includes(filter.slice(0, filter.indexOf("/"))),
      ),
    { error: "A grouping's filters must belong to its levels." },
  );

const sortingSchema = z.object({
  levels: z
    .array(
      z.object({
        direction: z.enum(["ascending", "descending"]),
        slug: kebabSlugSchema,
      }),
    )
    .max(SORTING_MAXIMUM_LEVELS),
});

/** Left-out fields or tags read as none. */
const selectingSchema = z.object({
  attributes: z
    .array(kebabSlugSchema)
    .max(SELECTING_MAXIMUM_ATTRIBUTES)
    .nullish(),
  fields: z
    .array(kebabSlugSchema)
    .max(SELECTING_MAXIMUM_FIELDS)
    .nullish()
    .transform((slugs) => slugs ?? []),
  tags: z
    .array(kebabSlugSchema)
    .max(SELECTING_MAXIMUM_TAGS)
    .nullish()
    .transform((slugs) => slugs ?? []),
});

/** The metric slugs a level query asks for. */
export const metricsSchema = z
  .array(kebabSlugSchema)
  .max(METRICS_MAXIMUM_LENGTH);

const viewingSchema = z.object({ view: kebabSlugSchema });

const paginationSchema = z.object({
  page: z.number().int().min(1),
  size: z.number().int().min(1).max(PAGE_MAXIMUM_SIZE),
});

/**
 * The standard query an API answers; a path fits its grouping.
 */
export const queryInputSchema = z
  .object({
    filtering: filteringSchema.nullish(),
    grouping: groupingSchema.nullish(),
    pagination: paginationSchema,
    path: z.array(filterSlugSchema).max(PATH_MAXIMUM_LENGTH).nullish(),
    selecting: selectingSchema.nullish(),
    sorting: sortingSchema.nullish(),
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
