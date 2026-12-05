import {
  BASE_COLUMNS,
  DEFAULT_COLUMN_IDS,
} from "../../../../layouts/table/table.constants";
import { DERIVED_FIELD_IDS } from "../filter-strip/components/event-filter-model/event-filters.constants";
import { SORT_OPTIONS } from "../sort-strip/sort-strip.constants";

import type { EventSelectionInput } from "../../../../../graphql/generated/operations";
import type { EventFilterField } from "../filter-strip/components/event-filter-model/event-filters.types";
import type { EventGroupField } from "../group-strip/components/event-group-model/event-groups.types";
import type { GroupSort } from "../group-strip/components/event-group-tree/event-group-tree.types";

// 🔏 Private Functions

/**
 * The sorts left once columns are unselected: Tags, Event count and metrics stay, the rest only with their column; none for the default.
 */
export function dropHiddenSorts(
  sorts: readonly GroupSort[] | undefined,
  selected: readonly string[],
  fields: readonly EventGroupField[],
): readonly GroupSort[] | undefined {
  if (sorts === undefined) {
    return undefined;
  }

  const keys = restrictSortKeys(selected);
  const roots = restrictGroupFields(fields, selected);
  const kept: GroupSort[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const sort of sorts) {
    if (isSortOfColumn(sort, keys, roots)) {
      kept.push(sort);
    }
  }

  if (kept.length === sorts.length) {
    return sorts;
  }

  return kept.length === 0 ? undefined : kept;
}

// 🌎 Public Functions

/**
 * The ids of the columns the table shows: the link's, else the defaults.
 */
export function getSelectedColumnIds(
  columns: readonly string[] | undefined,
): readonly string[] {
  return columns === undefined || columns.length === 0
    ? DEFAULT_COLUMN_IDS
    : columns;
}

/**
 * Whether a tag root or a tag of it is among the selected columns.
 */
export function isTagSelected(
  rootId: string,
  tagIds: readonly string[],
  selected: readonly string[],
): boolean {
  return (
    selected.includes(rootId) || tagIds.some((id) => selected.includes(id))
  );
}

/**
 * The filter fields that fit a selected column: tag roots and the derived fields of Name, Start and End.
 */
export function restrictFilterFields(
  fields: readonly EventFilterField[],
  selected: readonly string[],
): EventFilterField[] {
  const kept: EventFilterField[] = [];

  for (const field of fields) {
    const options =
      "options" in field && Array.isArray(field.options)
        ? (field.options as readonly { value: string }[])
        : [];
    const keep = field.id.startsWith("tag:")
      ? isTagSelected(
          field.id,
          options.map((option) => option.value),
          selected,
        )
      : isDerivedFieldSelected(field.id, selected);

    if (keep) {
      kept.push(field);
    }
  }

  return kept;
}

/**
 * The tag roots a sort may rank by: those selected, or only their selected tags.
 */
export function restrictGroupFields(
  fields: readonly EventGroupField[],
  selected: readonly string[],
): EventGroupField[] {
  const kept: EventGroupField[] = [];

  for (const field of fields) {
    if (selected.includes(field.id)) {
      kept.push(field);
      continue;
    }

    const nodes = field.nodes.filter((node) => selected.includes(node.id));

    if (nodes.length > 0) {
      kept.push({ ...field, nodes });
    }
  }

  return kept;
}

/**
 * The sort keys for the selected columns: Tags and Event count, then each of Name, Start, End and Duration with its column.
 */
export function restrictSortKeys(
  selected: readonly string[],
): readonly string[] {
  const offered: Readonly<Record<string, boolean>> = {
    count: true,
    duration: selected.includes("duration"),
    end: selected.includes("end"),
    first: selected.includes("start") || selected.includes("end"),
    name: selected.includes("name"),
    order: true,
    start: selected.includes("start"),
  };
  const keys: string[] = [];

  for (const option of SORT_OPTIONS) {
    if (offered[option.key] === true) {
      keys.push(option.key);
    }
  }

  return keys;
}

/**
 * The table's selection: the columns shown and, unless colors read every tag, the tags beneath the tag columns shown.
 */
export function toEventSelectInput(
  columns: readonly string[] | undefined,
  isColored: boolean,
): EventSelectionInput {
  const selected = getSelectedColumnIds(columns);
  const baseIds = new Set<string>(BASE_COLUMNS.map((column) => column.id));
  const chosen = selected.filter((id) => baseIds.has(id));

  return isColored
    ? { columns: chosen }
    : { columns: chosen, tags: selected.filter((id) => !baseIds.has(id)) };
}

/**
 * Whether a derived filter field fits a selected column: Name for text, Start and End for duration.
 */
function isDerivedFieldSelected(
  id: string,
  selected: readonly string[],
): boolean {
  const start = selected.includes("start");
  const end = selected.includes("end");

  if (id === DERIVED_FIELD_IDS.text) {
    return selected.includes("name");
  }

  if (id === DERIVED_FIELD_IDS.durationMinutes) {
    return start && end;
  }

  return start || end;
}

/**
 * Whether a sort needs no column, or the one it orders by is among those offered.
 */
function isSortOfColumn(
  sort: GroupSort,
  keys: readonly string[],
  roots: readonly EventGroupField[],
): boolean {
  if (sort.key === "metric") {
    return true;
  }

  if (sort.key !== "tag") {
    return keys.includes(sort.key);
  }

  return roots.some(
    (root) =>
      root.id === sort.tag || root.nodes.some((node) => node.id === sort.tag),
  );
}
