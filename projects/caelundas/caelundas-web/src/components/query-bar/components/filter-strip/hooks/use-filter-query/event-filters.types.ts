import type { ReactNode } from "react";

// 🏷️ Types

/**
 * A field the filter offers, with its operators and options.
 */
export interface EventFilterField {
  /**
   * The operator a rule falls back to when it changes field.
   */
  defaultOperator?: string;
  description?: string;
  disabled?: boolean;
  /**
   * Names the value panel the field uses in place of its type's, such as a date range.
   */
  editor?: string;
  fields?: EventFilterField[];
  icon?: ReactNode;
  id: string;
  keywords?: string[];
  label: string;
  /**
   * The most a number field takes.
   */
  maximum?: number;
  /**
   * The least a number field takes.
   */
  minimum?: number;
  /**
   * The operators the field offers, else its type's.
   */
  operators?: EventFilterOperator[];
  options?: EventFilterOption[];
  placeholder?: string;
  /**
   * For a tag field, the menu heading it sits beneath.
   */
  section?: null | string;
  /**
   * Whether a branch can be filtered itself; a leaf always can.
   */
  selectable?: boolean;
  type?: "boolean" | "multiselect" | "number" | "range" | "select" | "text";
  /**
   * Names each tag, those the options leave out too.
   */
  valueNames?: ReadonlyMap<string, string>;
}

/** Rules under one combinator, which may nest. */
export interface EventFilterGroup {
  combinator: "and" | "or";
  id: string;
  rules: EventFilterNode[];
  type: "group";
}

/**
 * A condition or a nested group of them.
 */
export type EventFilterNode = EventFilterGroup | EventFilterRule;

/**
 * How a rule compares its field, and how many values it takes.
 */
export interface EventFilterOperator {
  arity?: "many" | "none" | "one" | "range";
  /**
   * Left out of the operator list, though a restored rule may still hold it.
   */
  hidden?: boolean;
  /**
   * The opposite operator, which negating flips to.
   */
  inverse?: string;
  label: string;
  value: string;
}

/**
 * One pick a field lists, with its tag data.
 */
export interface EventFilterOption {
  data?: unknown;
  description?: string;
  disabled?: boolean;
  icon?: ReactNode;
  keywords?: string[];
  label: string;
  value: string;
}

/**
 * The whole filter tree, always a group.
 */
export type EventFilterQuery = EventFilterGroup;

/**
 * One condition of the filter tree, as the calendar stores it.
 */
export interface EventFilterRule {
  id: string;
  negated?: boolean;
  operator: string;
  path: string[];
  type: "rule";
  value: EventFilterValue | undefined;
}

/**
 * A rule value: picks, a range, or text; else unfinished.
 */
export type EventFilterValue =
  | (null | number | string)[]
  | null
  | number
  | string;

/**
 * A filter group from a parsed link, possibly holding valueless rules.
 */
export interface LooseEventFilterGroup {
  combinator: "and" | "or";
  id: string;
  rules: readonly (LooseEventFilterGroup | LooseEventFilterRule)[];
  type: "group";
}

/**
 * A filter rule as it arrives from somewhere looser than the builder.
 */
export interface LooseEventFilterRule {
  id: string;
  negated?: boolean | undefined;
  operator: string;
  path: readonly string[];
  type: "rule";
  value?: EventFilterValue | undefined;
}
