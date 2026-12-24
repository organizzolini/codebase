import type {
  EventFilterField,
  EventFilterQuery,
} from "../../../use-filter-query/event-filters.types";
import type { UseEventFilterFieldsResult } from "../use-event-filter-fields/use-event-filter-fields.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/** Describes one tag option. */
export type DescribeTagOption = UseEventFilterFieldsResult["describeTagOption"];

/**
 * What the Filter list reads of the fields and the filter.
 */
export interface UseFilterCascaderResult {
  /**
   * The attributes to filter by, each with the values it takes beneath it.
   */
  createFilterItems: (fields: readonly EventFilterField[]) => CascaderNode[];
  /**
   * Whether a row is a value that can be ticked, not an attribute or folder.
   */
  isValue: (node: CascaderNode) => boolean;
  /**
   * A field's ticked values, a tag field's as its one key when all are meant.
   */
  settleValues: (
    next: readonly string[],
    previous: readonly string[],
    field: Readonly<EventFilterField>,
  ) => string[];
  /**
   * The filter ticked values mean: one rule per field with picks.
   */
  toFilterQuery: (
    ticked: readonly string[],
    fields: readonly EventFilterField[],
    query: EventFilterQuery,
  ) => EventFilterQuery;
  /**
   * What to tick for a filter: each value its rules pick.
   */
  toFilterValue: (
    fields: readonly EventFilterField[],
    query: EventFilterQuery,
  ) => string[];
  /**
   * The rows to tick for a field's picked tags.
   */
  toPickedValues: (
    field: EventFilterField,
    picked: readonly string[],
  ) => string[];
}
