import { ATTRIBUTES, ROOTS, TAGS } from "@codebase/enumerrans-core";
import { ConditionOperator, queryInputSchema } from "@codebase/interface";

// 🔐 Private Constants

// 🔑 Public Constants

/** How a number attribute may be compared. */
export const NUMBER_ATTRIBUTE_OPERATORS: readonly ConditionOperator[] = [
  ConditionOperator.IS,
  ConditionOperator.BETWEEN,
  ConditionOperator.AT_LEAST,
  ConditionOperator.AT_MOST,
  ConditionOperator.GREATER_THAN,
  ConditionOperator.LESS_THAN,
  ConditionOperator.ANY,
];

/** How an attribute with listed values may be compared. */
export const CATEGORY_ATTRIBUTE_OPERATORS: readonly ConditionOperator[] = [
  ConditionOperator.IS,
  ConditionOperator.ALL_OF,
  ConditionOperator.ANY,
];

/** The roots, and the attributes each stands for as a grouping facet. */
export const ROOT_ROWS = [
  ...ROOTS.map(({ slug }) => ({ parents: [], slug })),
  ...ATTRIBUTES.filter(
    (attribute) => "values" in attribute || attribute.groupingSteps.length > 0,
  ).map(({ order, root, slug }) => ({
    parents: [{ order, slug: root }],
    slug,
  })),
];

/** The roots, their listing attributes and those attributes' values, for a filter. */
export const FILTER_ROWS = [
  ...ROOTS.map(({ slug }) => ({ parents: [], slug })),
  ...ATTRIBUTES.flatMap((attribute) =>
    "values" in attribute
      ? [
          {
            isFilterable: true,
            parents: [{ order: attribute.order, slug: attribute.root }],
            slug: attribute.slug,
          },
          ...attribute.values.map((value, index) => ({
            parents: [{ order: index + 1, slug: attribute.slug }],
            slug: value,
          })),
        ]
      : [],
  ),
];

// The server leaves DuckLake at 1 thread, which keeps its other sessions small.
/** About a third faster than one; heavy filters need two CPUs. */
export const ANALYTICAL_QUERY_SETTINGS = { threads: 2 } as const;

/** The attributes whose values form a scale, so records sort by them. */
export const SCALES: ReadonlySet<string> = new Set(
  TAGS.filter(({ isSortable }) => isSortable).map(({ slug }) => slug),
);

/** The sort slug that orders headings by their count. */
export const COUNT_SORT = "count";

/** The query a reader may send, within the shared limits. */
export const QUERY_SCHEMA: ReturnType<typeof queryInputSchema> =
  queryInputSchema();

/** The value for numbers fitting no child or bucket. */
export const OTHER = "other";

/** The sort slug that orders members by their own value. */
export const VALUE_SORT = "value";
