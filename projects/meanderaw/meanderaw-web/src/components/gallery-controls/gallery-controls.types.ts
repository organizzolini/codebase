import type {
  FilterQuery,
  FilterField as PresentationField,
  FilterNode as PresentationNode,
  FilterRule as PresentationRule,
} from "@codebase/presentation";

// 🏷️ Types

/**
 * How a group joins the rules and groups in it.
 */
export type FilterCombinator = "and" | "or";

/**
 * A field a rule may name: a shape field or a characteristic.
 */
export interface FilterField {
  /** Where it is measured, or shape for the shape fields. */
  category: string;
  description: string;
  /** Whether a number field takes whole numbers only. */
  isInteger: boolean;
  /** Whether it names a kind of meander. */
  isPattern: boolean;
  /** What a rule, a chip and a sort name it by. */
  key: string;
  label: string;
  type: FilterFieldType;
  /** How many meanders hold each stored value, where counts exist. */
  valueCounts: readonly { meanderCount: number; value: number }[];
}

/**
 * What a field holds, which decides the operators it takes.
 */
export type FilterFieldType = "boolean" | "number" | "text";

/**
 * Rules and nested groups under one combinator.
 */
export interface FilterGroup {
  combinator: FilterCombinator;
  rules: FilterNode[];
}

/**
 * What the link holds of a filter: tree, rows, repeats.
 */
export interface FilterLink {
  filter: FilterGroup | undefined;
  repeats: number;
  rows: RowsFilter;
}

/**
 * A rule or a nested group of them.
 */
export type FilterNode = FilterGroup | FilterRule;

/**
 * How a rule compares its field with its value.
 */
export type FilterOperator =
  | "between"
  | "eq"
  | "gt"
  | "gte"
  | "is"
  | "is_not"
  | "lt"
  | "lte"
  | "ne";

/**
 * One condition: a field, an operator and the value it compares.
 */
export interface FilterRule {
  field: string;
  operator: FilterOperator;
  value: FilterValue;
}

/**
 * What a rule compares with: a number, range, flag or text.
 */
export type FilterValue = [number, number] | boolean | number | string;

/**
 * A category branch or characteristic leaf the Filters component offers.
 */
export type GalleryFilterField = PresentationField<GalleryFilterValue>;

/**
 * A condition or a nested group of them.
 */
export type GalleryFilterNode = PresentationNode<GalleryFilterValue>;

/**
 * The whole tree the Filters component edits, always a group.
 */
export type GalleryFilterQuery = FilterQuery<GalleryFilterValue>;

/**
 * One condition of the Filters tree.
 */
export type GalleryFilterRule = PresentationRule<GalleryFilterValue>;

/**
 * A number, flag, text, or a range maybe half typed.
 */
export type GalleryFilterValue =
  | (number | undefined)[]
  | boolean
  | number
  | string;

/**
 * The rows rule every filter holds: an operator and its value.
 */
export interface RowsFilter {
  operator: FilterOperator;
  value: FilterValue;
}
