import { z } from "zod";

import type { MeanderFilterOperator } from "../../graphql/generated/operations";
import type {
  FilterCombinator,
  FilterField,
  FilterFieldType,
  FilterGroup,
  FilterLink,
  FilterOperator,
  RowsFilter,
} from "./gallery-controls.types";
import type { FilterOperator as PresentationOperator } from "@codebase/presentation";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * Repeats a link opens on when it names no valid count.
 */
export const DEFAULT_REPEATS = 12;

/**
 * The two ways a group joins what is in it.
 */
export const FILTER_COMBINATORS = [
  "and",
  "or",
] as const satisfies readonly FilterCombinator[];

/**
 * Every operator a rule may name, as a link writes it.
 */
export const FILTER_OPERATORS = [
  "between",
  "eq",
  "gt",
  "gte",
  "is",
  "is_not",
  "lt",
  "lte",
  "ne",
] as const satisfies readonly FilterOperator[];

/**
 * How deep the tree nests: the API's 6 less one.
 */
export const MAXIMUM_FILTER_DEPTH = 5;

/**
 * The tree's rule and group cap: 128 less two.
 */
export const MAXIMUM_FILTER_ENTRIES = 126;

/**
 * The rows rule a link names none for.
 */
export const DEFAULT_ROWS_FILTER: RowsFilter = { operator: "eq", value: 4 };

/**
 * The longest field key or text in a rule; the API's limit.
 */
export const MAXIMUM_FILTER_TEXT_LENGTH = 64;

/**
 * The operator a rule on each kind of field starts on.
 */
export const DEFAULT_OPERATORS: Record<FilterFieldType, FilterOperator> = {
  boolean: "is",
  number: "eq",
  text: "eq",
};

/**
 * Each operator as the API names it.
 */
export const OPERATOR_INPUTS: Record<FilterOperator, MeanderFilterOperator> = {
  between: "BETWEEN",
  eq: "EQ",
  gt: "GT",
  gte: "GTE",
  is: "IS",
  is_not: "IS_NOT",
  lt: "LT",
  lte: "LTE",
  ne: "NE",
};

/**
 * The operators each kind of field takes, in picker order.
 */
export const OPERATORS_BY_TYPE: Record<
  FilterFieldType,
  readonly FilterOperator[]
> = {
  boolean: ["is", "is_not"],
  number: ["eq", "ne", "lt", "lte", "gt", "gte", "between"],
  text: ["eq", "ne"],
};

/**
 * The rows field, which every filter requires a rule on.
 */
export const ROWS_FILTER_FIELD: FilterField = {
  category: "shape",
  description: "How many rows the meander has",
  isInteger: true,
  isPattern: false,
  key: "rows",
  label: "Rows",
  type: "number",
  valueCounts: [],
};

/**
 * The repeats field, which every filter requires a rule on.
 */
export const REPEATS_FILTER_FIELD: FilterField = {
  category: "shape",
  description: "How many times the meander repeats",
  isInteger: true,
  isPattern: false,
  key: "repeats",
  label: "Repeats",
  type: "number",
  valueCounts: [],
};

/**
 * The shape fields a tree rule may name, in picker order.
 */
export const SHAPE_FILTER_FIELDS: readonly FilterField[] = [
  {
    category: "shape",
    description: "How many columns the meander has",
    isInteger: true,
    isPattern: false,
    key: "columns",
    label: "Columns",
    type: "number",
    valueCounts: [],
  },
  {
    category: "shape",
    description: "Which lattice the meander sits on",
    isInteger: false,
    isPattern: false,
    key: "lattice",
    label: "Lattice",
    type: "text",
    valueCounts: [],
  },
  {
    category: "shape",
    description: "Whether the meander comes from the historical corpus",
    isInteger: false,
    isPattern: false,
    key: "isHardcoded",
    label: "Hardcoded",
    type: "boolean",
    valueCounts: [],
  },
];

/**
 * Validates a combinator a control hands over.
 */
export const filterCombinatorSchema = z.enum(FILTER_COMBINATORS);

/**
 * Validates an operator a control hands over.
 */
export const filterOperatorSchema = z.enum(FILTER_OPERATORS);

/**
 * Validates a rule from a link.
 */
export const filterRuleSchema = z.object({
  field: z.string().min(1).max(MAXIMUM_FILTER_TEXT_LENGTH),
  operator: filterOperatorSchema,
  value: z.union([
    z.boolean(),
    z.number(),
    z.string().max(MAXIMUM_FILTER_TEXT_LENGTH),
    z.tuple([z.number(), z.number()]),
  ]),
});

/**
 * Validates a filter tree from a link.
 */
export const filterGroupSchema: z.ZodType<FilterGroup> = z.lazy(() =>
  z.object({
    combinator: filterCombinatorSchema,
    rules: z.array(z.union([filterGroupSchema, filterRuleSchema])),
  }),
);

/**
 * Reads a filter tree from a link, or none for anything else.
 */
export const linkedFilterSchema = z.unknown().transform((value) => {
  const parsed = filterGroupSchema.safeParse(value);

  return parsed.success ? parsed.data : undefined;
});

/**
 * Reads the rows rule from a link, or none for anything else.
 */
export const linkedRowsSchema = z.unknown().transform((value) => {
  const parsed = filterRuleSchema
    .pick({ operator: true, value: true })
    .safeParse(value);

  return parsed.success ? parsed.data : undefined;
});

/**
 * What the link holds by default: no tree, rows 4, repeats 12.
 */
export const DEFAULT_FILTER_LINK: FilterLink = {
  filter: undefined,
  repeats: DEFAULT_REPEATS,
  rows: DEFAULT_ROWS_FILTER,
};

/**
 * The id of the Filters tree's root group.
 */
export const ROOT_ID = "filter";

/**
 * The operators a number field takes, as the API names them.
 */
export const NUMBER_FIELD_OPERATORS: PresentationOperator[] = [
  { inverse: "ne", label: "equals", value: "eq" },
  { inverse: "eq", label: "does not equal", value: "ne" },
  { inverse: "lte", label: "is greater than", value: "gt" },
  { inverse: "lt", label: "is at least", value: "gte" },
  { inverse: "gte", label: "is less than", value: "lt" },
  { inverse: "gt", label: "is at most", value: "lte" },
  { arity: "range", label: "is between", value: "between" },
];

/**
 * The operators a flag field takes.
 */
export const BOOLEAN_FIELD_OPERATORS: PresentationOperator[] = [
  { inverse: "is_not", label: "is", value: "is" },
  { inverse: "is", label: "is not", value: "is_not" },
];

/**
 * The operators a text field takes.
 */
export const TEXT_FIELD_OPERATORS: PresentationOperator[] = [
  { inverse: "ne", label: "equals", value: "eq" },
  { inverse: "eq", label: "does not equal", value: "ne" },
];

/**
 * The one operator the repeats rule takes.
 */
export const REPEATS_FIELD_OPERATORS: PresentationOperator[] = [
  { label: "equals", value: "eq" },
];

/**
 * Why a half-typed or fractional number is refused.
 */
export const WHOLE_NUMBER_MESSAGE = "Enter a whole number.";

/**
 * The rows field by its key, for reading the rows rule alone.
 */
export const ROWS_FIELDS: ReadonlyMap<string, FilterField> = new Map([
  [ROWS_FILTER_FIELD.key, ROWS_FILTER_FIELD],
]);

/**
 * The repeats field by its key, for reading the repeats rule alone.
 */
export const REPEATS_FIELDS: ReadonlyMap<string, FilterField> = new Map([
  [REPEATS_FILTER_FIELD.key, REPEATS_FILTER_FIELD],
]);

/**
 * What a number rule's value may be, whole where counted.
 */
export const NUMBER_SCHEMAS = {
  fractional: {
    range: z.tuple([z.number(), z.number()]),
    single: z.number(),
  },
  whole: {
    range: z.tuple([z.int(), z.int()]),
    single: z.int(),
  },
} as const;
