import { DERIVED_FIELD_IDS } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.constants";
import { getSelectedColumnIds } from "../../../components/querying/query-bar/components/select-strip/select-strip-scope.utilities";
import { SORT_OPTIONS } from "../../../components/querying/query-bar/components/sort-strip/sort-strip.constants";
import { toUrlKey } from "../../../components/querying/query-bar/components/sort-strip/sort-strip.utilities";

import type { EventFilterField } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { EventGroupField } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { EventSortLevelInput } from "../../../graphql/generated/operations";
import type { UseSelectStripScopeResult } from "./use-select-strip-scope.types";

// 🧩 Hook

/**
 * Gives how the selected columns scope the other strips: the sorts, sort keys, tag roots and filter fields that fit them.
 */
export function useSelectStripScope(): UseSelectStripScopeResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    dropHiddenSorts,
    getSelectedColumnIds,
    isTagSelected,
    restrictFilterFields,
    restrictGroupFields,
    restrictSortKeys,
  };
}

// 🔏 Private Functions

/**
 * The sorts left once columns are unselected: Tags, Event count and metrics stay, the rest only with their column; none for the default.
 */
function dropHiddenSorts(
  sorts: readonly EventSortLevelInput[] | undefined,
  selected: readonly string[],
  fields: readonly EventGroupField[],
): readonly EventSortLevelInput[] | undefined {
  if (sorts === undefined) {
    return undefined;
  }

  const keys = restrictSortKeys(selected);
  const roots = restrictGroupFields(fields, selected);
  const kept: EventSortLevelInput[] = [];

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
  sort: EventSortLevelInput,
  keys: readonly string[],
  roots: readonly EventGroupField[],
): boolean {
  const key = toUrlKey(sort);

  if (key === "metric") {
    return true;
  }

  if (key !== "tag") {
    return key !== undefined && keys.includes(key);
  }

  return roots.some(
    (root) =>
      root.id === sort.tag || root.nodes.some((node) => node.id === sort.tag),
  );
}

/**
 * Whether a tag root or a tag of it is among the selected columns.
 */
function isTagSelected(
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
function restrictFilterFields(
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
function restrictGroupFields(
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
function restrictSortKeys(selected: readonly string[]): readonly string[] {
  const offered: Readonly<Record<string, boolean>> = {
    count: true,
    duration: selected.includes("duration"),
    end: selected.includes("end"),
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
