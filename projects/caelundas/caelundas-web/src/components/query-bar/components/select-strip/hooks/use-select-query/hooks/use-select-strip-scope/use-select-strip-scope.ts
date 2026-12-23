import { getSelectedColumnIds } from "../../../../../../../calendar-frame/events-api.utilities";
import {
  METRIC_SORT_PATTERN,
  SORT_KEYS,
  SORT_OPTIONS,
} from "../../../../../../query-string.constants";

import type { SortLevelInput } from "../../../../../../../../graphql/generated/operations";
import type { EventGroupField } from "../../../../../group-strip/hooks/use-group-query/event-groups.types";
import type { UseSelectStripScopeResult } from "./use-select-strip-scope.types";

// 🧩 Hook

/**
 * Gives how the selected columns scope the other strips: the sorts, sort keys and tag roots that fit them.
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
    restrictGroupFields,
    restrictSortKeys,
  };
}

// 🔏 Private Functions

/**
 * The sorts left once columns are unselected: Tags, Event count and metrics stay, the rest only with their column; none for the default.
 */
function dropHiddenSorts(
  sorts: readonly SortLevelInput[] | undefined,
  selected: readonly string[],
  fields: readonly EventGroupField[],
): readonly SortLevelInput[] | undefined {
  if (sorts === undefined) {
    return undefined;
  }

  const keys = restrictSortKeys(selected);
  const roots = restrictGroupFields(fields, selected);
  const kept: SortLevelInput[] = [];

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
 * Whether a sort needs no column, or the one it orders by is among those offered.
 */
function isSortOfColumn(
  { field }: SortLevelInput,
  keys: readonly string[],
  roots: readonly EventGroupField[],
): boolean {
  // A metric's alone; `duration`, also a column, is read as the column.
  if (METRIC_SORT_PATTERN.test(field)) {
    return true;
  }

  if (SORT_KEYS.has(field)) {
    return keys.includes(field);
  }

  return roots.some(
    (root) => root.id === field || root.nodes.some((node) => node.id === field),
  );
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
 * The sort keys for the selected columns: Tag order and Count, then each of Name, Start, End and Duration with its column.
 */
function restrictSortKeys(selected: readonly string[]): readonly string[] {
  const keys: string[] = [];

  for (const { slug } of SORT_OPTIONS) {
    if (slug === "group" || slug === "count" || selected.includes(slug)) {
      keys.push(slug);
    }
  }

  return keys;
}
