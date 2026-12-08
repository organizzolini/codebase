import type {
  EventFilterField,
  EventFilterQuery,
} from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { UseEventFilterFieldsResult } from "../../../../filter-strip/use-event-filter-fields/use-event-filter-fields.types";
import type { UseGroupStripItemsResult } from "../../../../group-strip/use-group-strip-items/use-group-strip-items.types";
import type { UseGroupLevelsResult } from "../../../../group-strip/use-group-strip/hooks/use-group-levels/use-group-levels.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/** Describes one tag option. */
export type DescribeTagOption = UseEventFilterFieldsResult["describeTagOption"];

/** The group strip tools the Filter list borrows. */
export type GroupStripTools = Pick<UseGroupLevelsResult, "createTagParent"> &
  Pick<UseGroupStripItemsResult, "nestZodiacNodes">;

/**
 * An option's node and how far beneath its root it sits.
 */
export interface OptionEntry {
  depth: number;
  node: CascaderNode;
}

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
